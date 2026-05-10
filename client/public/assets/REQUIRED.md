# Required image assets

Drop each file directly into this folder. Filenames are case-sensitive and must match exactly.
A `[ ]` means missing, `[x]` means already present.

## Branding
- [x] `nust-logo.png` — NUST emblem (Navbar, StaffNavbar, Footer)
- [x] `hero-bg.jpg` — homepage hero background

## Home page — featured grid
- [x] `featured-pool.jpg` — Olympic-size pool
- [x] `featured-gym.jpg` — gym
- [x] `featured-bowling.jpg` — bowling alley
- [x] `featured-courts.jpg` — indoor courts
- [x] `featured-squash.jpg` — squash courts

## Home page — announcements (also reused on /events)
- [ ] `announcement-swimming.jpg` — swimming competition
- [ ] `announcement-cricket.jpg` — cricket tournament
- [ ] `announcement-maintenance.jpg` — pool maintenance notice

## Facilities page — one card per facility
- [ ] `facility-badminton.jpg`
- [ ] `facility-snooker.jpg`
- [ ] `facility-tabletennis.jpg`
- [ ] `facility-default.jpg` — fallback for any unmapped facility

## Events page (seeded events)
- [ ] `event-archery.jpg` — beginner archery lessons

---

After uploading any new image referenced in `server/seed.js`, re-run `node seed.js`
so the database event rows pick up the new path.
