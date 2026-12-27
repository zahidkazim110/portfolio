# Portfolio

The portfolio of Zahid Kazim: https://zahidkazim110.github.io/portfolio/

Plain HTML, CSS and JavaScript, with no build step.

| File | What it holds |
|---|---|
| `index.html`, `projects.html`, `about.html`, `experience.html`, `contact.html` | The main pages |
| `projects/` | One page for each project |
| `img/photo.jpg` | Your photo. Add a square picture with exactly this name and it shows on the home and about pages |
| `css/style.css` | The look. Colours are at the top |
| `js/site.js` | The hand on the home page and the contact form |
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

## Credits

Icons: Bootstrap Icons, MIT licence. Fonts: Gabarito and Atkinson Hyperlegible Next, under the SIL Open Font License (see `fonts/`).
