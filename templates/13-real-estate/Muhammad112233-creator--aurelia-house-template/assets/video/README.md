# Video folder

The "About the project" modal looks for:

    assets/video/aurelia-film.mp4

Until that file exists, the modal shows a graceful placeholder notice, so the
site never looks broken.

**Recommended export settings**

| Setting | Value |
|---|---|
| Format | MP4 (H.264 video + AAC audio) |
| Resolution | 1920×1080 |
| Size target | under 20 MB (30–60 s teaser) |
| Poster frame | already provided — `assets/img/hero.jpg` |

**.gitignore note**
The template's `.gitignore` excludes raw `.mp4`/`.mov` masters from version
control (GitHub rejects files over 100 MB). Keep your master locally, export a
web-sized copy, and commit only the compressed file by temporarily removing
the ignore rule if you want the film inside the repository.
