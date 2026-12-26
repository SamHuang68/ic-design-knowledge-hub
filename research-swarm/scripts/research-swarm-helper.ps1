<#
.SYNOPSIS
    專業主題研究蜂群輔助腳本（Research Swarm Helper，相容 Windows PowerShell 5.1 與 PowerShell 7+）。

.DESCRIPTION
    依據 `research-swarm/research-blueprints.json` 與六階段研究方法論，提供以下非破壞性作業模式：
    1. Status         ：顯示 Research Swarm 六階段管線與彈性角色參考，或檢視既有研究專案目錄狀態。
    2. Init           ：於 `-OutputDir` 安全建立標準研究專案目錄結構（00-charter 至 05-qa-audit）、
                        `research-manifest.json`、`00-charter/CHARTER.md` 與 `05-qa-audit/unknowns-ledger.md`。
                        預設不覆寫既有檔案（除非明確指定 `-Force`）。
    3. Validate       ：檢查專案目錄結構、`research-manifest.json` 欄位完整性、L3/L4 強制離線旗標與專家分工資料夾。
    4. GeneratePrompt ：依 `-BlueprintId`、`-SecurityTier` 與額外 `-ExtraSpecialists` 產出可直接貼上的 `/swarm` 派工提示詞。
    5. SyncFallback   ：自 `research-blueprints.json` 單一真源同步產出 `js/blueprints-fallback.js`，確保 `file://` 直接開啟主控台零錯誤。

.EXAMPLE
    .\scripts\research-swarm-helper.ps1 -Action Status

.EXAMPLE
    .\scripts\research-swarm-helper.ps1 -Action Init -OutputDir ".\projects\ic-design-knowledge-hub" `
        -ProjectName "IC Design Knowledge Hub" -BlueprintId ic-design-knowledge-hub -SecurityTier L1

.EXAMPLE
    .\scripts\research-swarm-helper.ps1 -Action Validate -ProjectDir ".\projects\ic-design-knowledge-hub"
#>

[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [ValidateSet('Status', 'Init', 'Validate', 'GeneratePrompt', 'SyncFallback')]
    [string]$Action,

    [Parameter(Mandatory = $false)]
    [string]$ProjectDir = '',

    [Parameter(Mandatory = $false)]
    [string]$OutputDir = '.\projects\research-project',

    [Parameter(Mandatory = $false)]
    [string]$ProjectName = 'IC Design Knowledge Hub',

    [Parameter(Mandatory = $false)]
    [string]$BlueprintId = 'ic-design-knowledge-hub',

    [Parameter(Mandatory = $false)]
    [ValidateSet('', 'L1', 'L2', 'L3', 'L4')]
    [string]$SecurityTier = '',

    [Parameter(Mandatory = $false)]
    [string[]]$ExtraSpecialists = @(),

    [Parameter(Mandatory = $false)]
    [switch]$Force
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$SwarmRoot = Split-Path -Parent $PSScriptRoot
$BlueprintsPath = Join-Path $SwarmRoot 'research-blueprints.json'
$FallbackJsPath = Join-Path $SwarmRoot 'js\blueprints-fallback.js'

if (-not (Test-Path -LiteralPath $BlueprintsPath)) {
    throw "Cannot find blueprints dataset: $BlueprintsPath"
}

$Utf8NoBom = New-Object System.Text.UTF8Encoding($false)
$RawJson = [System.IO.File]::ReadAllText($BlueprintsPath, [System.Text.Encoding]::UTF8)
$SwarmData = $RawJson | ConvertFrom-Json

function Write-Utf8File {
    param(
        [string]$Path,
        [string]$Content,
        [bool]$AllowOverwrite
    )
    $parent = Split-Path -Parent $Path
    if (-not (Test-Path -LiteralPath $parent)) {
        New-Item -ItemType Directory -Path $parent -Force | Out-Null
    }
    if ((Test-Path -LiteralPath $Path) -and (-not $AllowOverwrite)) {
        Write-Output "  [SKIP] Exists: $Path"
        return
    }
    [System.IO.File]::WriteAllText($Path, $Content, $Utf8NoBom)
    Write-Output "  [WRITE] $Path"
}

function Get-BlueprintById {
    param([string]$Id)
    $bp = $SwarmData.blueprints | Where-Object { $_.id -eq $Id } | Select-Object -First 1
    if ($null -eq $bp) {
        $validIds = ($SwarmData.blueprints | ForEach-Object { $_.id }) -join ', '
        throw "Unknown BlueprintId '$Id'. Valid IDs: $validIds"
    }
    return $bp
}

function Get-EffectiveSpecialists {
    param(
        $Blueprint,
        [string[]]$Extras
    )
    $list = New-Object System.Collections.Generic.List[string]
    foreach ($sp in $Blueprint.specialists) {
        if (-not [string]::IsNullOrWhiteSpace($sp)) {
            $list.Add($sp.Trim())
        }
    }
    foreach ($ex in $Extras) {
        if (-not [string]::IsNullOrWhiteSpace($ex)) {
            foreach ($part in ($ex -split ',')) {
                $trimmed = $part.Trim()
                if ($trimmed -and (-not $list.Contains($trimmed))) {
                    $list.Add($trimmed)
                }
            }
        }
    }
    return $list.ToArray()
}

switch ($Action) {
    'SyncFallback' {
        $jsContent = "/* Auto-generated from research-blueprints.json by research-swarm-helper.ps1 -Action SyncFallback */`n" +
                     "window.RESEARCH_SWARM_FALLBACK = " + $RawJson.Trim() + ";`n"
        Write-Utf8File -Path $FallbackJsPath -Content $jsContent -AllowOverwrite $true
        Write-Output "Synced offline fallback dataset successfully."
    }

    'Status' {
        if ([string]::IsNullOrWhiteSpace($ProjectDir)) {
            Write-Output "=== Research Swarm Reference (Scalable 6 + N Subagents) ==="
            Write-Output ("Blueprints : " + $SwarmData.blueprints.Count)
            Write-Output ("Stages     : " + $SwarmData.pipelineStages.Count)
            Write-Output ""
            Write-Output "Pipeline Stages:"
            foreach ($st in $SwarmData.pipelineStages) {
                Write-Output ("  {0} | {1} ({2})" -f $st.code, $st.title, ($st.owners -join ', '))
            }
            Write-Output ""
            Write-Output "Available Blueprints:"
            foreach ($bp in $SwarmData.blueprints) {
                Write-Output ("  - {0} [{1}, {2} Agents] : {3}" -f $bp.id, $bp.defaultSecurityTier, $bp.recommendedSubagents, $bp.name)
            }
        }
        else {
            $manifestPath = Join-Path $ProjectDir 'research-manifest.json'
            if (-not (Test-Path -LiteralPath $manifestPath)) {
                throw "Manifest not found in ProjectDir: $manifestPath"
            }
            $manifest = ([System.IO.File]::ReadAllText($manifestPath, [System.Text.Encoding]::UTF8)) | ConvertFrom-Json
            Write-Output ("=== Research Project Status: {0} ===" -f $manifest.projectName)
            Write-Output ("Blueprint      : {0}" -f $manifest.blueprintId)
            Write-Output ("Security Tier  : {0} (offlineLocalOnly={1})" -f $manifest.securityTier, $manifest.offlineLocalOnly)
            Write-Output ("Subagent Count : {0} ({1} Core + {2} Specialists)" -f $manifest.totalSubagents, $manifest.coreRoles.Count, $manifest.specialists.Count)
            Write-Output ("Specialists    : {0}" -f ($manifest.specialists -join ', '))
        }
    }

    'Init' {
        $bp = Get-BlueprintById -Id $BlueprintId
        $effectiveTier = if ([string]::IsNullOrWhiteSpace($SecurityTier)) { $bp.defaultSecurityTier } else { $SecurityTier }
        $offlineOnly = ($effectiveTier -eq 'L3' -or $effectiveTier -eq 'L4')
        $specialists = Get-EffectiveSpecialists -Blueprint $bp -Extras $ExtraSpecialists
        $coreRoles = if ($offlineOnly) {
            @('research-director', 'knowledge-architect', 'technical-synthesizer', 'fact-qa-auditor')
        } else {
            @('research-director', 'source-librarian', 'knowledge-architect', 'technical-synthesizer', 'hub-integrator', 'fact-qa-auditor')
        }
        $totalAgents = $coreRoles.Count + $specialists.Count

        $stageDirs = @(
            '00-charter',
            '01-sources',
            '02-domain-notes',
            '03-knowledge-architecture',
            '04-deliverables',
            '05-qa-audit'
        )

        Write-Output ("Initializing Research Swarm workspace at: {0}" -f $OutputDir)
        foreach ($sd in $stageDirs) {
            $full = Join-Path $OutputDir $sd
            if (-not (Test-Path -LiteralPath $full)) {
                New-Item -ItemType Directory -Path $full -Force | Out-Null
            }
        }
        foreach ($sp in $specialists) {
            $spDir = Join-Path $OutputDir ("02-domain-notes\" + $sp)
            if (-not (Test-Path -LiteralPath $spDir)) {
                New-Item -ItemType Directory -Path $spDir -Force | Out-Null
            }
        }

        $manifestObj = [ordered]@{
            schemaVersion    = 1
            projectName      = $ProjectName
            blueprintId      = $bp.id
            createdUtc       = (Get-Date).ToUniversalTime().ToString('yyyy-MM-ddTHH:mm:ssZ')
            securityTier     = $effectiveTier
            offlineLocalOnly = $offlineOnly
            totalSubagents   = $totalAgents
            coreRoles        = $coreRoles
            specialists      = $specialists
            stages           = [ordered]@{
                'S0' = 'completed'
                'S1' = 'pending'
                'S2' = 'pending'
                'S3' = 'pending'
                'S4' = 'pending'
                'S5' = 'pending'
            }
        }
        $manifestJson = $manifestObj | ConvertTo-Json -Depth 6
        Write-Utf8File -Path (Join-Path $OutputDir 'research-manifest.json') -Content $manifestJson -AllowOverwrite ([bool]$Force)

        $charterLines = New-Object System.Collections.Generic.List[string]
        $charterLines.Add("# 研究憲章：$ProjectName")
        $charterLines.Add("")
        $charterLines.Add("- **藍圖 ID**：``$($bp.id)``")
        $charterLines.Add("- **資安與 IP 分級**：``$effectiveTier``（``offlineLocalOnly = $offlineOnly``）")
        $charterLines.Add("- **蜂群編制**：共 **$totalAgents 位 Subagents**（$($coreRoles.Count) 位核心角色 + $($specialists.Count) 位動態領域專家）")
        $charterLines.Add("- **研究摘要**：$($bp.summary)")
        $charterLines.Add("")
        $charterLines.Add("## 一、蜂群角色與單一寫入責任區")
        $charterLines.Add("")
        $charterLines.Add("### 核心角色（Core Roles）")
        foreach ($cr in $coreRoles) {
            $charterLines.Add("- ``$cr``")
        }
        $charterLines.Add("")
        $charterLines.Add("### 動態領域專家池（Scalable Domain Specialists）")
        foreach ($sp in $specialists) {
            $charterLines.Add("- ``$sp`` -> 單一寫入目錄：``02-domain-notes/$sp/``")
        }
        $charterLines.Add("")
        $charterLines.Add("## 二、預期核心交付物")
        $charterLines.Add("")
        foreach ($deliv in $bp.deliverables) {
            $charterLines.Add("- $deliv")
        }

        if ($bp.id -eq 'ic-design-knowledge-hub') {
            $charterLines.Add("")
            $charterLines.Add("## 三、首發專案章節總綱（6 大支柱 24 章）")
            $charterLines.Add("")
            foreach ($pillar in $SwarmData.flagshipProject.pillars) {
                $charterLines.Add("### $($pillar.code)：$($pillar.title)（主責：``$($pillar.specialist)``）")
                foreach ($ch in $pillar.chapters) {
                    $charterLines.Add("- $ch")
                }
                $charterLines.Add("")
            }
        }

        Write-Utf8File -Path (Join-Path $OutputDir '00-charter\CHARTER.md') -Content ($charterLines -join "`n") -AllowOverwrite ([bool]$Force)

        $unknownsContent = @(
            "# 未知項與來源口徑差異清冊（Unknowns Ledger）",
            "",
            "| 編號 | 所屬章節 / 領域 | 項目說明 | 狀態（NDA機密 / 業界無共識 / 待補E1來源） | 處置方式 |",
            "| :---: | :--- | :--- | :--- | :--- |",
            "| U-01 | 全域 | Foundry 先進節點未公開 PDK 實測參數（如精確電容/漏電表） | NDA 機密 | 僅以公開文獻趨勢與比例說明，不虛構精確值 |"
        ) -join "`n"
        Write-Utf8File -Path (Join-Path $OutputDir '05-qa-audit\unknowns-ledger.md') -Content $unknownsContent -AllowOverwrite ([bool]$Force)

        $sourcesContent = @(
            "# 權威來源分級索引（Primary Source Index）",
            "",
            "依 ``research-methodology.md`` 將來源分為 E1（標準／論文）、E2（權威教科書）、E3（一線實務與開源晶片專案）、E4（次級參考，不可單獨作結論依據）。",
            "",
            "| 編號 | 證據等級 | 來源名稱與版本 | 涵蓋支柱 / 章節 | 備註 |",
            "| :---: | :---: | :--- | :--- | :--- |"
        ) -join "`n"
        Write-Utf8File -Path (Join-Path $OutputDir '01-sources\sources-index.md') -Content $sourcesContent -AllowOverwrite ([bool]$Force)

        Write-Output "Initialization complete."
    }

    'Validate' {
        if ([string]::IsNullOrWhiteSpace($ProjectDir)) {
            throw "Validate requires -ProjectDir."
        }
        $errors = New-Object System.Collections.Generic.List[string]
        $manifestPath = Join-Path $ProjectDir 'research-manifest.json'
        if (-not (Test-Path -LiteralPath $manifestPath)) {
            $errors.Add("Missing research-manifest.json")
        }
        else {
            $manifest = ([System.IO.File]::ReadAllText($manifestPath, [System.Text.Encoding]::UTF8)) | ConvertFrom-Json
            if (($manifest.securityTier -eq 'L3' -or $manifest.securityTier -eq 'L4') -and (-not $manifest.offlineLocalOnly)) {
                $errors.Add("Security violation: L3/L4 project MUST have offlineLocalOnly = true.")
            }
            foreach ($dir in @('00-charter', '01-sources', '02-domain-notes', '03-knowledge-architecture', '04-deliverables', '05-qa-audit')) {
                if (-not (Test-Path -LiteralPath (Join-Path $ProjectDir $dir))) {
                    $errors.Add("Missing stage directory: $dir")
                }
            }
            foreach ($sp in $manifest.specialists) {
                $spDir = Join-Path $ProjectDir ("02-domain-notes\" + $sp)
                if (-not (Test-Path -LiteralPath $spDir)) {
                    $errors.Add("Missing specialist partition directory: 02-domain-notes/$sp")
                }
            }
            if (-not (Test-Path -LiteralPath (Join-Path $ProjectDir '00-charter\CHARTER.md'))) {
                $errors.Add("Missing 00-charter/CHARTER.md")
            }
            if (-not (Test-Path -LiteralPath (Join-Path $ProjectDir '05-qa-audit\unknowns-ledger.md'))) {
                $errors.Add("Missing 05-qa-audit/unknowns-ledger.md")
            }
        }

        if ($errors.Count -gt 0) {
            Write-Output "VALIDATION FAILED:"
            foreach ($e in $errors) {
                Write-Output "  - $e"
            }
            exit 2
        }
        Write-Output ("VALIDATION PASSED: {0} (Subagents={1}, Tier={2}, offlineLocalOnly={3})" -f $manifest.projectName, $manifest.totalSubagents, $manifest.securityTier, $manifest.offlineLocalOnly)
    }

    'GeneratePrompt' {
        $bp = Get-BlueprintById -Id $BlueprintId
        $effectiveTier = if ([string]::IsNullOrWhiteSpace($SecurityTier)) { $bp.defaultSecurityTier } else { $SecurityTier }
        $offlineOnly = ($effectiveTier -eq 'L3' -or $effectiveTier -eq 'L4')
        $specialists = Get-EffectiveSpecialists -Blueprint $bp -Extras $ExtraSpecialists
        $coreRoles = if ($offlineOnly) {
            @('research-director', 'knowledge-architect', 'technical-synthesizer', 'fact-qa-auditor')
        } else {
            @('research-director', 'source-librarian', 'knowledge-architect', 'technical-synthesizer', 'hub-integrator', 'fact-qa-auditor')
        }
        $totalAgents = $coreRoles.Count + $specialists.Count

        Write-Output ("/swarm 請啟動「專業主題研究蜂群（Research Swarm）」執行專案「{0}」，遵守 research-swarm/SWARM_PLAYBOOK.md 與 research-methodology.md。" -f $ProjectName)
        Write-Output ("- 藍圖 ID：{0}" -f $bp.id)
        Write-Output ("- 資安分級：{0}（offlineLocalOnly={1}）" -f $effectiveTier, $offlineOnly)
        Write-Output ("- 總編制：{0} Subagents（Core: {1}；Specialists: {2}）" -f $totalAgents, ($coreRoles -join ', '), ($specialists -join ', '))
    }
}
