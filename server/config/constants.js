// Real artists. `id` = Spotify artist ID where known. Where id is null (or does not match
// the artist name), spotifyService looks the artist up by name and caches the real ID.
const ARTISTS = [
  // ---- Hindi / Indian (12) ----
  { name: 'Arijit Singh', group: 'hindi', id: '4YRxDV8wJFPHPTeXepOstw' },
  { name: 'Atif Aslam', group: 'hindi', id: '5ZsFI1h6hIdQRw2ti0hz81' },
  { name: 'Shreya Ghoshal', group: 'hindi', id: '0oOet2f43PA68X5RxKobEy' },
  { name: 'Jubin Nautiyal', group: 'hindi', id: null },
  { name: 'Sonu Nigam', group: 'hindi', id: null },
  { name: 'Neha Kakkar', group: 'hindi', id: null },
  { name: 'Badshah', group: 'hindi', id: null },
  { name: 'Diljit Dosanjh', group: 'hindi', id: null },
  { name: 'AP Dhillon', group: 'hindi', id: null },
  { name: 'Vishal Mishra', group: 'hindi', id: null },
  { name: 'Sunidhi Chauhan', group: 'hindi', id: null },
  { name: 'A.R. Rahman', group: 'hindi', id: '1mYsTxnqsietFxj1OgoGbG' },
  // ---- English / International (12) ----
  { name: 'Taylor Swift', group: 'english', id: '06HL4z0CvFAxyc27GXpf02' },
  { name: 'Ed Sheeran', group: 'english', id: '6eUKZXaKkcviH0Ku9w2n3V' },
  { name: 'Justin Bieber', group: 'english', id: '1uNFoZAHBGtllmzznpCI3s' },
  { name: 'The Weeknd', group: 'english', id: '1Xyo4u8uXC1ZmMpatF05PJ' },
  { name: 'Bruno Mars', group: 'english', id: '0du5cEVh5yTK9QJze8zA0C' },
  { name: 'Adele', group: 'english', id: '4dpARuHxo51G3z768sgnrY' },
  { name: 'Billie Eilish', group: 'english', id: '6qqNVTkY8uBg9cP3Jd7DAH' },
  { name: 'Dua Lipa', group: 'english', id: '6M2wZ9GZgrQXHCFfjv46we' },
  { name: 'Coldplay', group: 'english', id: '4gzpq5DPGxSnKTe4SA8HAU' },
  { name: 'Imagine Dragons', group: 'english', id: '53XhwfbYqKCa1cC15pYq2q' },
  { name: 'Ariana Grande', group: 'english', id: '66CXWjxzNUsdJxJ2JdwvnR' },
  { name: 'Shawn Mendes', group: 'english', id: '7n2wHs1TKAczGzO7Dd2rGr' },
];

// Mood -> Spotify catalog search queries (real songs come from Spotify search)
const MOODS = [
  { id: 'sad', name: 'Sad', color: '#4b6cb7', description: 'Emotional songs for quiet moments', queries: ['sad songs hindi', 'sad songs english', 'Arijit Singh sad', 'Adele'] },
  { id: 'happy', name: 'Happy', color: '#f7b733', description: 'Upbeat, feel-good tracks', queries: ['happy songs', 'feel good hits', 'Bruno Mars', 'bollywood happy songs'] },
  { id: 'romantic', name: 'Romantic', color: '#e8458b', description: 'Love songs for every heart', queries: ['romantic hindi songs', 'love songs', 'Jubin Nautiyal romantic', 'Ed Sheeran love'] },
  { id: 'chill', name: 'Chill', color: '#2ea6a0', description: 'Easy, laid-back listening', queries: ['chill songs', 'chill hindi songs', 'lofi chill', 'Billie Eilish chill'] },
  { id: 'energetic', name: 'Energetic', color: '#e8590c', description: 'Workout and dance energy', queries: ['workout songs', 'dance hits', 'Badshah party', 'Dua Lipa dance'] },
  { id: 'relaxed', name: 'Relaxed', color: '#6a9955', description: 'Slow down and breathe', queries: ['relaxing songs', 'acoustic calm', 'A.R. Rahman soothing', 'Coldplay calm'] },
  { id: 'heartbreak', name: 'Heartbreak', color: '#8e2a3a', description: 'For when love hurts', queries: ['heartbreak songs hindi', 'breakup songs', 'Atif Aslam heartbreak', 'Taylor Swift breakup'] },
  { id: 'motivational', name: 'Motivational', color: '#7b4fd1', description: 'Songs to push you forward', queries: ['motivational songs', 'inspirational songs', 'Imagine Dragons', 'bollywood motivational'] },
];

const ROLES = { USER: 'user', ADMIN: 'admin', SUPER_ADMIN: 'superadmin' };

module.exports = { ARTISTS, MOODS, ROLES };
