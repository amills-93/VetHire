<template>
  <div class="min-h-screen bg-canvas flex flex-col font-mono text-black">
    <AppHeader />

    <main class="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-8 space-y-8">
      <div class="border-b border-black pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 class="text-xl font-bold tracking-tight">
            Help, Scoring Guide & Tour
          </h1>
          <p class="text-xs text-neutral-600 mt-0.5">
            Everything you need to know about translating your military experience into civilian hiring success.
          </p>
        </div>

        <NuxtLink
          to="/"
          class="vh-btn-white py-1.5 px-4 text-xs font-bold"
        >
          &larr; Return to Dashboard
        </NuxtLink>
      </div>

      <div class="bg-white border-2 border-black p-6 space-y-5">
        <div class="flex items-center justify-between border-b border-neutral-200 pb-2">
          <h2 class="text-sm font-bold text-black uppercase tracking-wider">
            3-Step Platform Tour
          </h2>
          <span class="text-xs text-vh-green font-bold">End-to-End Workflow</span>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="border border-black p-4 space-y-2 bg-neutral-50">
            <div class="w-6 h-6 bg-black text-white text-xs font-bold flex items-center justify-center">1</div>
            <div class="font-bold text-xs text-black">Upload & Extract</div>
            <p class="text-[11px] text-neutral-600 leading-relaxed">
              Upload your PDF, DOCX, or TXT military resume. Files are parsed 100% locally in your browser. OPSEC is preserved without cloud storage of raw documents.
            </p>
          </div>

          <div class="border border-black p-4 space-y-2 bg-neutral-50">
            <div class="w-6 h-6 bg-black text-white text-xs font-bold flex items-center justify-center">2</div>
            <div class="font-bold text-xs text-black">Translate & Refine</div>
            <p class="text-[11px] text-neutral-600 leading-relaxed">
              Review military-to-civilian suggestions side-by-side with high-contrast diffs. Accept, edit inline in your own words, or skip. Global undo is always available.
            </p>
          </div>

          <div class="border border-black p-4 space-y-2 bg-neutral-50">
            <div class="w-6 h-6 bg-black text-white text-xs font-bold flex items-center justify-center">3</div>
            <div class="font-bold text-xs text-black">Match & Export</div>
            <p class="text-[11px] text-neutral-600 leading-relaxed">
              Compare your demilitarized resume against live civilian job postings. Select missing keywords to inject them with preview, and download a publication-ready PDF.
            </p>
          </div>
        </div>
      </div>

      <div class="bg-white border-2 border-black p-6 space-y-5">
        <div class="border-b border-neutral-200 pb-2">
          <h2 class="text-sm font-bold text-black uppercase tracking-wider">
            Civilian Readiness Scoring Guide (100 Points)
          </h2>
          <p class="text-xs text-neutral-600 mt-0.5">
            Your score updates dynamically as you accept suggestions and tailor skills.
          </p>
        </div>

        <div class="space-y-4 text-xs">
          <div class="p-3 border border-neutral-300 space-y-1">
            <div class="flex items-center justify-between font-bold text-black">
              <span>1. Sections Present</span>
              <span>20 Max Points</span>
            </div>
            <p class="text-[11px] text-neutral-600">
              Evaluates standard private-sector document architecture: Professional Summary (7 pts), Core Competencies / Technical Skills (7 pts), and Professional Experience (6 pts).
            </p>
          </div>

          <div class="p-3 border border-neutral-300 space-y-1">
            <div class="flex items-center justify-between font-bold text-black">
              <span>2. Quantified Bullets with Metrics</span>
              <span>25 Max Points</span>
            </div>
            <p class="text-[11px] text-neutral-600">
              Civilian hiring directors scan for measurable impact. Bullets featuring percentages, uptime figures, headcount, dollar budgets, or efficiency gains award 5 points each (up to 25 pts).
            </p>
          </div>

          <div class="p-3 border border-neutral-300 space-y-1">
            <div class="flex items-center justify-between font-bold text-black">
              <span>3. Target-Role Keyword Coverage</span>
              <span>30 Max Points</span>
            </div>
            <p class="text-[11px] text-neutral-600">
              Measures keyword parity against civilian job descriptions for your chosen track (e.g. ITIL, ServiceNow, NIST RMF, SLAs). Each role-aligned keyword adds 3 points (up to 30 pts).
            </p>
          </div>

          <div class="p-3 border border-neutral-300 space-y-1">
            <div class="flex items-center justify-between font-bold text-black">
              <span>4. Demilitarized Tone (Jargon Penalty)</span>
              <span>25 Max Points</span>
            </div>
            <p class="text-[11px] text-neutral-600">
              Starts at 25 points. Each raw, untranslated military abbreviation (eMASS, CCRI, TCNO, NCOER, OPORD, S-3) deducts 2.5 points. Accepting translation suggestions restores these points immediately.
            </p>
          </div>
        </div>
      </div>

      <div class="bg-white border-2 border-black p-6 space-y-4">
        <h2 class="text-sm font-bold text-black uppercase tracking-wider border-b border-neutral-200 pb-2">
          Frequently Asked Questions
        </h2>

        <div class="space-y-3 text-xs">
          <div class="space-y-1">
            <div class="font-bold text-black">&bull; Is my military data private and OPSEC compliant?</div>
            <p class="text-neutral-600 text-[11px] leading-relaxed pl-3">
              Yes. Parsing and translation occurs locally inside your browser session. Do not upload classified, SAP, or SCI operational material.
            </p>
          </div>

          <div class="space-y-1">
            <div class="font-bold text-black">&bull; How do civilian hiring managers view military ranks?</div>
            <p class="text-neutral-600 text-[11px] leading-relaxed pl-3">
              Ranks such as First Sergeant, NCOIC, or Flight Chief are often misunderstood as entry or mid-level. Translating them to Senior Operations Manager or Director matches commercial leadership scope.
            </p>
          </div>

          <div class="space-y-1">
            <div class="font-bold text-black">&bull; Can I revert suggestions if I change my mind?</div>
            <p class="text-neutral-600 text-[11px] leading-relaxed pl-3">
              Yes. You can click Undo at any point, or click Revert on any individual feedback item to restore original wording.
            </p>
          </div>
        </div>
      </div>

      <div class="pt-4 text-center">
        <NuxtLink
          to="/upload"
          class="vh-btn-green py-2.5 px-6 text-xs font-bold inline-flex items-center gap-2"
        >
          <span>Get Started: Upload a Resume</span>
          <span>&rarr;</span>
        </NuxtLink>
      </div>
    </main>
  </div>
</template>

<script setup>
useHead({
  title: 'VetHire - Help, Tour & Scoring Guide'
})
</script>
