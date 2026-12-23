# Wedding Invitation Website

Plain HTML, CSS and JavaScript. No build step. Edit **config.js** for almost everything.

## Open and test
- Quick look: unzip, then double-click `index.html`.
- Closer to the real thing: in this folder run `python3 -m http.server 8000` and open http://localhost:8000
- Test on real phones after publishing, especially music and video on an iPhone.

If the page shows a "config.js could not be loaded" message, a quote or comma is missing in config.js.

## Names, date, time, venue
In `config.js` change `groomName`, `brideName`, `date` (YYYY-MM-DD), `startTime`, `endTime`,
`venueName`, `venueAddress`, `bibleVerse`.
- Set `dateIsPlaceholder: false` once the date is real. Until then the page shows `[WEDDING DATE]`,
  while the calendar and countdown use the sample date.
- Set `utcOffset` to the venue's offset on the day, so the countdown and calendar file are right
  for guests in other time zones.
- "Get Directions" turns on once `venueAddress` is filled in. To pin an exact spot, paste a Google Maps link in `mapsLink`.

## Opening envelope
Guests see a sealed envelope first; tapping it (or the button) opens the invitation and starts the music.
It shows once per visit: refreshing the same tab skips it, and a new visit shows it again.
While testing, add `?envelope` to the end of the address to see it every time.
Change the wording under `envelope` in config.js, or set `enabled: false` to remove it.
Its colours are `ivory` and `rose` under `colours`.

## Programme
Edit the `programme` list in `config.js`. Replace `time: ""` with e.g. `time: "4:00 PM"` when confirmed.
Add, remove or reorder lines freely.

## Photographs
Put your files in these places, using these names (lower case, `.jpg`):

    assets/images/engagement/photo1.jpg ... photo4.jpg
    assets/images/pre-wedding/photo1.jpg ... photo4.jpg
    assets/images/shimglina/photo1.jpg ... photo4.jpg
    assets/images/calendar-background.jpg
    assets/images/thank-you-background.jpg

Web hosts treat `Photo1.JPG` and `photo1.jpg` as different files. iPhone HEIC photos must be saved as JPG first.
Resize to about 1600 px on the long side and keep each under about 400 KB (squoosh.app works well).
Gallery photos are shown whole, never stretched or cropped. Portrait shape (4:5) fills the frame best.
The thank-you photo is cropped to fit its arch, so keep faces near the centre.

## Opening video
Save it as `assets/video/wedding-intro.mp4` (H.264 MP4). About 30 seconds, 1280x720 or 1080x1920,
ideally under 10 MB. It is always muted, so you can remove its audio. This command does all of that:

    ffmpeg -i original.mov -t 30 -vf "scale=1280:-2" -c:v libx264 -crf 27 -pix_fmt yuv420p -an -movflags +faststart wedding-intro.mp4

The video fills the screen, so edges are trimmed on tall phones. Keep the couple centred.
`video.poster` in config.js can point to a still image to show if the video can't play.

## Music
Save it as `assets/music/background-music.mp3` (about 5 minutes; 128 kbps is plenty, roughly 5 MB).
Change `music.volume` and `music.fadeSeconds` in config.js.

What to expect:
- Most browsers, and all iPhones, block sound until the guest taps, clicks or presses a key.
  Scrolling alone does not count. The music then starts.
- iPhones ignore website volume settings, so there is no fade or preset level there.
  For a gentle start on every device, add the fade-in and lower the level in the MP3 itself:
  `ffmpeg -i song.mp3 -af "volume=0.6,afade=t=in:d=4" -b:a 128k background-music.mp3`
- If there is no MP3, the speaker button is hidden.
- Use music you have the right to publish.

## Reduced motion
Guests who have "reduce motion" switched on see no animations, no auto-sliding and a still video.
If your video doesn't move on your own device, check that setting.

## Connect the RSVP form
Until connected, the form tells guests that nothing was sent.

**Formspree (works on any host)**
1. Create a form at formspree.io and copy its address.
2. In config.js: `provider: "endpoint", endpoint: "https://formspree.io/f/yourid"`

**Netlify Forms (Netlify hosting only)**
1. In config.js: `provider: "netlify"`
2. In the Netlify dashboard, enable form detection under Forms, then deploy again. Replies appear there.

**Google Sheets or your own server**
Use `provider: "endpoint"` with your URL. It receives a form-encoded POST with
`name`, `attending`, `guests`, `message`, and must reply with JSON such as `{"ok": true}`
and allow requests from your site.

Always send a test RSVP after publishing and check that it arrived.

## Publish
**Netlify:** go to app.netlify.com/drop and drag this whole folder onto the page.

**GitHub Pages:**
1. Create a repository and upload the contents of this folder (`index.html` at the top level).
   GitHub's web upload limits each file to 25 MB.
2. Settings → Pages → Deploy from a branch → `main`, `/ (root)` → Save.

Anyone with the link can see the site, including your venue and photos. On GitHub Pages with a
public repository, the files are public too.

## Link previews
WhatsApp and similar apps don't run JavaScript. To show your names in the preview, edit the
`og:title` and `og:description` lines at the top of `index.html`.

## Self-hosting fonts (optional)
Download Great Vibes, Cormorant Garamond and Montserrat from fonts.google.com into `assets/fonts/`,
add `@font-face` rules to `style.css`, and remove the Google Fonts lines in `index.html`.
