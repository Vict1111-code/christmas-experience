# A Christmas surprise
URL: https://christmas-experience-five.vercel.app/ 

A 3D Christmas journey in the browser that you send by link and that people can pass on.

1. **Welcome:** the friend's name, who sent it, and "Enter with music".
2. **The tree and the gifts:** drag to look around, tap 5 gifts to open a wish in each, tap ornaments to ring them.
3. **The letter:** a Christmas letter from the sender.
4. **Christmas through time:** 8 drawn scenes, from Bethlehem to Christmas in Nigeria today.
5. **Light the tree and fireworks:** hold the star to light the tree, tap the sky to launch fireworks, then the sparks spell Merry Christmas and Happy New Year 2027.
6. **Pass it on:** type a friend's name, your name, a message and wishes, and get a new link to send.

Works on phones and laptops. Plain HTML, CSS and JavaScript with three.js from a CDN. No build step.

## Run locally

```bash
python3 -m http.server 8000
```

Open http://localhost:8000.

## Links

- Default: `https://YOUR-SITE/`
- Quick name: `https://YOUR-SITE/?to=Ada&from=Victor`
- Full: the "Pass it on" scene makes a `?d=` link that carries names, message and wishes.

## Change the defaults

Edit `content.js`: default sender, letter, the 5 wishes and the history scenes.

## Credits

- "Carol of the Bells" (Mykola Leontovych), United States Air Force Band of the Rockies, 1993. Public domain. [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Carol_of_the_Bells_-_Concert_Band_-_United_States_Air_Force_Band_of_the_Rockies.mp3)
- "Jingle Bells" by Kevin MacLeod (incompetech.com), CC BY 3.0. [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Jingle_Bells_(ISRC_USUAN1100187).mp3)
- three.js, MIT licence.

## History sources

- AD 336 Roman record of December 25: [History Today](https://www.historytoday.com/archive/months-past/first-christmas-celebration)
- Greccio nativity, 1223: [EWTN News](https://www.ewtnnews.com/world/europe/st-francis-and-the-story-of-the-first-nativity-scene)
