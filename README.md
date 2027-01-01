# Portfolio

The portfolio of Zahid Kazim: https://zahidkazim110.github.io/portfolio/

Plain HTML, CSS and JavaScript, with no build step.

| File | What it holds |
|---|---|
| `index.html`, `projects.html`, `about.html`, `experience.html`, `contact.html` | The main pages |
| `projects/` | One page for each project |
| `demos/` | Demos that open on their own page |
| `formready-privacy.html` | The FormReady privacy policy. Google Play links here, so keep its name and address |
| `img/photo.jpg` | Your photo. Add an upright picture with exactly this name and it shows on the about page |
| `css/style.css` | The look. Colours are at the top |
| `js/site.js` | Heading animation, SmartBot and the contact form |
| `js/dots.js` | The dots that fly into shapes. Each shape is a short drawing near the top |
| `js/firebase-config.js` | Your Firebase keys |
| `js/backend.js` | Saves messages and counts high fives |
| `firestore.rules` | Who may read and write in the database |

## Run it on your computer

```
python -m http.server 8000
```

Then open http://localhost:8000

## Turn on Firebase

1. Create a project at https://console.firebase.google.com
2. Build > Firestore Database > Create database.
3. Firestore > Rules: paste the contents of `firestore.rules` and publish.
4. Project settings > Your apps > Web: register an app and copy its config into `js/firebase-config.js`.

Messages then appear in Firestore under `messages`. Until this is done, "Send by email" opens the visitor's mail app. "Send on WhatsApp" needs no setup.

## Publish on Firebase Hosting too (optional)

```
npm install -g firebase-tools
firebase login
firebase deploy --project YOUR_PROJECT_ID
```

## After you change CSS or JavaScript

Raise the number in `?v=7` in the HTML files, so browsers fetch the new version.

## Credits

Icons: Bootstrap Icons, MIT licence. Fonts: Gabarito and Atkinson Hyperlegible Next, under the SIL Open Font License (see `fonts/`).
