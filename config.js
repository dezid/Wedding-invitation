/* =====================================================================
   WEDDING CONFIGURATION — this is the only file you normally need to edit.
   Anything written like [THIS] is a placeholder. Replace it with your own.
   Keep the quotes and commas exactly as they are.
   ===================================================================== */
window.WEDDING_CONFIG = {

  /* ---------- Couple ---------- */
  groomName: "Dawit",
  brideName: "Gelila",

  /* ---------- Date and time ---------- */
  date: "2027-02-20",          // SAMPLE DATE. Format: YYYY-MM-DD
  dateIsPlaceholder: false,     // change to false once you've entered the real date
  startTime: "15:00",          // 24-hour clock
  endTime: "21:00",            // 24-hour clock (same day)
  utcOffset: "+00:00",         // venue's time difference from UTC ON THE WEDDING DAY.
                               // UK summer "+01:00", UK winter "+00:00", India "+05:30"

  /* ---------- Venue ---------- */
  venueName: "Bethel Apostolic Ark",
  venueAddress: "Tetlow Lane, Salford M7 4BU",
  mapsLink: "https://maps.app.goo.gl/hRzz6pDjBqYsPFzL9?g_st=ic",

  /* ---------- Opening envelope ----------
     Shown once per visit (until the browser tab is closed).
     To see it again while testing, add ?envelope to the end of the web address. */
  envelope: {
    enabled: true,
    kicker: "You are invited",
    buttonText: "Open Invitation"
  },

  /* ---------- Words ---------- */
  invitationGreeting: "Dear Family and Friends,",
  invitationText: [
    "By God's grace and with grateful hearts, we are delighted to invite you to celebrate one of the most special days of our lives.",
    
  ],
  bibleVerse: {
    text: "ምድርና ሞላዋ ለእግዚአብሔር ናት፥ ዓለምም በእርስዋም የሚኖሩ ሁሉ።",
    reference: "መዝሙር 24:1"
  },
  thankYouText: [
    "Thank you for your presence, prayers, love and blessings.",
  ],

  /* ---------- Programme ----------
     time: "start" and "end" use startTime / endTime above.
     Leave time as "" until it is confirmed, then type it, e.g. "4:00 PM".
     icon: bells, rings, music, book, heart, dinner, cake, hands, star        */
  programme: [
    { time: "start",   title: "Programme begins",                  icon: "bells"  },
    { time: "3:30 PM", title: "Entrance of the Bride and Groom",   icon: "heart"  },
    { time: "",        title: "Worship",                           icon: "music"  },
    { time: "",        title: "God's Word",                        icon: "book"   },
    { time: "",        title: "Exchange of Wedding Vows",          icon: "rings"  },
    { time: "",        title: "Worship",                           icon: "music"  },
    { time: "",        title: "Dinner",                            icon: "dinner" },
    { time: "",        title: "Cake Cutting Ceremony",             icon: "cake"   },
    { time: "",        title: "Blessings from the Church Elders",  icon: "hands"  },
    { time: "end",     title: "End of Programme",                  icon: "star"   }
  ],

  /* ---------- Video ---------- ADD YOUR OWN VIDEO HERE */
  video: {
    src: "assets/video/wedding-intro.mp4",
    poster: ""                 // optional still image shown if the video can't play, e.g. "assets/images/video-poster.jpg"
  },

  /* ---------- Music ---------- ADD YOUR OWN MP3 HERE */
  music: {
    src: "assets/music/background-music.mp3",
    volume: 0.35,              // 0 to 1
    fadeSeconds: 4
  },

  /* ---------- Background photos ---------- ADD YOUR OWN PHOTOS HERE
     If a file is missing, a dark background is shown.                        */
  backgrounds: {
    calendar: "assets/images/calendar-background.jpg",
    thankYou: "assets/images/thank-you-background.jpg"   // shown as the framed thank-you photo
  },

  /* ---------- Galleries ---------- ADD YOUR OWN PHOTOS HERE */
  slideSeconds: 5,
  galleries: [
    { title: "Engagement Photos", photos: [
      "assets/images/engagement/photo1.jpg", "assets/images/engagement/photo2.jpg",
      "assets/images/engagement/photo3.jpg", "assets/images/engagement/photo4.jpg" ] },
    { title: "Pre-Wedding Photoshoot", photos: [
      "assets/images/pre-wedding/photo1.jpg", "assets/images/pre-wedding/photo2.jpg",
      "assets/images/pre-wedding/photo3.jpg", "assets/images/pre-wedding/photo4.jpg" ] },
    { title: "Shimglina Photos", photos: [
      "assets/images/shimglina/photo1.jpg", "assets/images/shimglina/photo2.jpg",
      "assets/images/shimglina/photo3.jpg", "assets/images/shimglina/photo4.jpg" ] }
  ],

  /* ---------- Colours ---------- */
  colours: {
    black: "#0a0a0a",
    charcoal: "#161616",
    white: "#f7f4ee",
    gold: "#cfb587",
    ivory: "#f4ecdc",       // envelope
    rose: "#a8686c"         // envelope button
  },

  /* ---------- RSVP ----------  see README.md
     provider: ""         not connected (the form says nothing was sent)
               "endpoint" Formspree, Google Apps Script, or your own server
               "netlify"  Netlify Forms (only when hosted on Netlify)         */
  rsvp: {
    provider: "endpoint",
    endpoint: "https://script.google.com/macros/s/AKfycbyL10s53Kto5nYBAjrrLHJZcjWdXzOPRc0YtCUbOnkV-ugiy2is2AwMj2_2D76dJACP0g/exec",              // e.g. "https://formspree.io/f/xxxxxxx"
    maxGuests: 6
  }
};
