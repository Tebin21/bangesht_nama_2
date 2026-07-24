Drop the real Doran Kurdish font files here to upgrade the site's typography:

  Doran.woff2
  Doran.woff

The site already declares an @font-face for "Doran" in style.css that points
at these exact filenames. As soon as both files exist in this folder, the
site will automatically start using Doran everywhere instead of the Vazirmatn
fallback — no code changes needed.
