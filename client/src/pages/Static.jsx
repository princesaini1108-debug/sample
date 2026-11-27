const pages = {
  about: ['About BeatBox', ['BeatBox is a music discovery app built around how you feel. Pick a mood, explore real singers, follow artists and other listeners, and keep your favourites in playlists.', 'Song, album and artist information comes from the Spotify catalog. Full-song playback uses the Spotify Web Playback SDK and needs a Spotify Premium account.']],
  contact: ['Contact', ['Questions or feedback? Write to support@beatbox.example.', 'Replace this address with your own before you publish the app.']],
  privacy: ['Privacy Policy', ['BeatBox stores your name, username, email, a bcrypt-hashed password, your profile details, playlists, likes and follows. Passwords are never stored in plain text.', 'Your login is kept in a secure HTTP-only cookie. Spotify sign-in is handled by Spotify and BeatBox never sees your Spotify password.', 'You can ask an admin to delete your account and data at any time. This is a sample policy; have it reviewed before launch.']],
  terms: ['Terms and Conditions', ['Use BeatBox for personal, non-commercial listening. Do not post unlawful or abusive playlist content; admins may remove it.', 'Music is streamed through Spotify under Spotify’s own terms. BeatBox does not store or distribute audio files.', 'This is a sample text; have it reviewed before launch.']],
};

export default function Static({ page }) {
  const [title, paras] = pages[page];
  return (<article className="prose"><h1 className="page-title">{title}</h1>{paras.map((p) => <p key={p}>{p}</p>)}</article>);
}
