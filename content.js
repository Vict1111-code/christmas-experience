/* Words and pictures for the Christmas experience.
   Change the default letter and wishes here. */
window.XMAS = {
  defaults: {
    from: 'Victor',
    to: '',
    message:
      'Christmas is a season of light, and you have been part of the light in my year. ' +
      'Thank you for every kind word, every laugh and every moment we shared.\n\n' +
      'As 2026 closes and 2027 begins, I wish you a home full of peace, a heart full of joy ' +
      'and a new year full of open doors.\n\n' +
      'Merry Christmas, and a happy and prosperous New Year. Compliments of the season!',
    wishes: [
      'Joy that fills your home all season long.',
      'Strength and good health for you and your family in 2027.',
      'Calm days, restful nights and a heart at peace.',
      'Open doors and big wins in the new year.',
      'The people who matter most, close to you.'
    ]
  },

  /* Christmas through time. Well-documented dates; see README for sources. */
  history: [
    {
      when: 'About 2,000 years ago',
      title: 'The first Christmas',
      text: 'The Gospels of Matthew and Luke tell of Jesus born in Bethlehem and laid in a manger, with shepherds and wise men coming to see him.',
      art: 'bethlehem'
    },
    {
      when: 'AD 336, Rome',
      title: 'December 25 is written down',
      text: 'A Roman calendar from that year holds the oldest record of the birth of Christ being kept on December 25.',
      art: 'rome'
    },
    {
      when: '300s, Myra',
      title: 'Saint Nicholas',
      text: 'A bishop in what is now Turkey becomes known for giving gifts in secret. His story later grows into Father Christmas and Santa Claus.',
      art: 'nicholas'
    },
    {
      when: '1223, Greccio, Italy',
      title: 'The first nativity scene',
      text: 'Saint Francis of Assisi sets up a living manger scene in a cave, and the custom spreads across the world.',
      art: 'greccio'
    },
    {
      when: '1500s, Germany',
      title: 'The Christmas tree',
      text: 'Families bring evergreen trees indoors and hang them with apples and sweets. The custom later spreads around the world.',
      art: 'tree'
    },
    {
      when: '1818, Oberndorf, Austria',
      title: 'Silent Night',
      text: 'On Christmas Eve, Silent Night is sung for the first time, with a guitar, in the small church of St Nicholas.',
      art: 'chapel'
    },
    {
      when: '1843, London',
      title: 'Cards and A Christmas Carol',
      text: 'The first Christmas cards are sold, and Charles Dickens publishes A Christmas Carol in the same month.',
      art: 'card'
    },
    {
      when: 'Today',
      title: 'Christmas around the world',
      text: 'Billions celebrate. In Nigeria, families travel home, churches fill for carol services, and friends greet each other with "Compliments of the season".',
      art: 'today'
    }
  ],

  art: {
    bethlehem: `<svg viewBox="0 0 400 220" aria-hidden="true"><defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1430"/><stop offset="1" stop-color="#2b3a78"/></linearGradient><radialGradient id="g1s"><stop offset="0" stop-color="#fff6c9"/><stop offset="1" stop-color="#fff6c9" stop-opacity="0"/></radialGradient></defs><rect width="400" height="220" fill="url(#g1)"/><circle cx="300" cy="46" r="60" fill="url(#g1s)"/><path d="M300 20l6 20 20 6-20 6-6 20-6-20-20-6 20-6z" fill="#ffe38a"/><path d="M300 52L200 150" stroke="#ffe38a" stroke-opacity=".35" stroke-width="3"/><path d="M0 180q100-40 200-10t200-6V220H0z" fill="#3b2a4a"/><path d="M120 190V130l60-40 60 40v60z" fill="#6b4226"/><path d="M110 134l70-50 70 50" fill="none" stroke="#3d2414" stroke-width="10" stroke-linecap="round"/><rect x="150" y="150" width="60" height="40" fill="#2a1a10"/><ellipse cx="180" cy="176" rx="18" ry="7" fill="#e7c36a"/><circle cx="180" cy="171" r="5" fill="#ffe0bd"/><circle cx="160" cy="158" r="7" fill="#c9a6ff"/><path d="M152 190q8-26 16 0z" fill="#6a4fa0"/><circle cx="200" cy="158" r="7" fill="#9bc4ff"/><path d="M192 190q8-26 16 0z" fill="#3a5bd9"/></svg>`,
    rome: `<svg viewBox="0 0 400 220" aria-hidden="true"><rect width="400" height="220" fill="#f3e3c3"/><path d="M60 60h280l-140-40z" fill="#d9c49b"/><rect x="60" y="60" width="280" height="14" fill="#c8b083"/><g fill="#eadbb9" stroke="#c8b083" stroke-width="2"><rect x="76" y="74" width="22" height="110"/><rect x="132" y="74" width="22" height="110"/><rect x="246" y="74" width="22" height="110"/><rect x="302" y="74" width="22" height="110"/></g><rect x="50" y="184" width="300" height="16" fill="#c8b083"/><rect x="168" y="92" width="64" height="72" rx="6" fill="#fffaf0" stroke="#a5803f" stroke-width="2"/><text x="200" y="118" text-anchor="middle" font-family="Georgia,serif" font-size="11" fill="#7a2a1a">VIII KAL.</text><text x="200" y="134" text-anchor="middle" font-family="Georgia,serif" font-size="11" fill="#7a2a1a">IAN.</text><text x="200" y="152" text-anchor="middle" font-family="Georgia,serif" font-size="9" fill="#7a2a1a">NATUS CHRISTUS</text></svg>`,
    nicholas: `<svg viewBox="0 0 400 220" aria-hidden="true"><rect width="400" height="220" fill="#1c2652"/><rect x="250" y="30" width="110" height="120" rx="55" fill="#0b1430" stroke="#c8a45a" stroke-width="6"/><circle cx="300" cy="70" r="3" fill="#fff"/><circle cx="330" cy="100" r="2" fill="#fff"/><circle cx="278" cy="112" r="2" fill="#fff"/><path d="M90 220q10-110 70-110t70 110z" fill="#c1272d"/><path d="M135 80l25-50 25 50z" fill="#c1272d" stroke="#ffcc4d" stroke-width="4"/><path d="M160 34v44" stroke="#ffcc4d" stroke-width="4"/><circle cx="160" cy="104" r="24" fill="#f1c9a0"/><path d="M138 110q22 50 44 0q-4 32-22 34q-18-2-22-34z" fill="#f2f2f2"/><path d="M215 160q20-10 34 4q10 20-10 34q-26 6-34-12q-6-16 10-26z" fill="#8a5a2b"/><path d="M226 158q6-12 16 0" stroke="#5a3a1a" stroke-width="4" fill="none"/><circle cx="270" cy="200" r="9" fill="#ffcc4d"/><circle cx="290" cy="206" r="7" fill="#ffcc4d"/></svg>`,
    greccio: `<svg viewBox="0 0 400 220" aria-hidden="true"><rect width="400" height="220" fill="#16203f"/><path d="M0 220V90q60-70 200-70t200 70v130z" fill="#4a3b33"/><path d="M60 220V120q40-60 140-60t140 60v100z" fill="#21170f"/><radialGradient id="g4"><stop offset="0" stop-color="#ffcf70" stop-opacity=".7"/><stop offset="1" stop-color="#ffcf70" stop-opacity="0"/></radialGradient><circle cx="200" cy="170" r="90" fill="url(#g4)"/><path d="M165 200l10-26h50l10 26z" fill="#8a5a2b"/><ellipse cx="200" cy="176" rx="22" ry="6" fill="#e7c36a"/><ellipse cx="110" cy="178" rx="36" ry="18" fill="#6b4a33"/><circle cx="82" cy="166" r="13" fill="#6b4a33"/><path d="M74 156l-6-10M90 156l6-10" stroke="#6b4a33" stroke-width="4"/><ellipse cx="292" cy="180" rx="30" ry="15" fill="#8d8d8d"/><circle cx="318" cy="166" r="11" fill="#8d8d8d"/><path d="M314 156l-2-16M324 156l4-16" stroke="#8d8d8d" stroke-width="5" stroke-linecap="round"/><rect x="196" y="120" width="8" height="22" fill="#fff4d6"/><path d="M200 112q5 6 0 10q-5-4 0-10z" fill="#ffcc4d"/></svg>`,
    tree: `<svg viewBox="0 0 400 220" aria-hidden="true"><rect width="400" height="220" fill="#f4e6cf"/><rect y="170" width="400" height="50" fill="#a8714a"/><rect x="40" y="40" width="80" height="90" fill="#9cc4e6" stroke="#6b4a33" stroke-width="8"/><path d="M80 40v90M40 85h80" stroke="#6b4a33" stroke-width="5"/><path d="M220 20l70 70h-30l50 45h-30l40 40H190l40-40h-30l50-45h-30z" fill="#1f6b4a"/><rect x="243" y="175" width="14" height="20" fill="#6b4a33"/><g fill="#d7263d"><circle cx="230" cy="108" r="7"/><circle cx="270" cy="128" r="7"/><circle cx="218" cy="160" r="7"/><circle cx="290" cy="164" r="7"/><circle cx="252" cy="76" r="6"/></g><g fill="#ffcc4d"><circle cx="248" cy="148" r="5"/><circle cx="262" cy="100" r="5"/></g></svg>`,
    chapel: `<svg viewBox="0 0 400 220" aria-hidden="true"><rect width="400" height="220" fill="#101a3a"/><g fill="#fff"><circle cx="40" cy="30" r="2"/><circle cx="120" cy="50" r="2"/><circle cx="360" cy="40" r="2"/><circle cx="300" cy="20" r="1.5"/></g><path d="M0 170q200-30 400 0v50H0z" fill="#e8eefc"/><rect x="90" y="90" width="110" height="90" fill="#d9c9a8"/><path d="M80 94l65-50 65 50z" fill="#8a3b2b"/><rect x="128" y="40" width="34" height="56" fill="#d9c9a8"/><path d="M122 44l23-30 23 30z" fill="#8a3b2b"/><rect x="132" y="130" width="26" height="50" rx="13" fill="#ffcf70"/><rect x="104" y="108" width="16" height="22" rx="8" fill="#ffcf70"/><rect x="170" y="108" width="16" height="22" rx="8" fill="#ffcf70"/><g transform="translate(290 120) rotate(-25)"><ellipse cx="0" cy="30" rx="26" ry="30" fill="#c98a4b"/><ellipse cx="0" cy="-4" rx="19" ry="22" fill="#c98a4b"/><circle cx="0" cy="18" r="8" fill="#2a1a10"/><rect x="-4" y="-70" width="8" height="64" fill="#6b4a33"/></g><g fill="#ffcc4d"><path d="M240 60v26a6 6 0 1 1-4-5V60h14v6z"/><path d="M350 90v24a6 6 0 1 1-4-5V90z"/></g></svg>`,
    card: `<svg viewBox="0 0 400 220" aria-hidden="true"><rect width="400" height="220" fill="#7a1f2b"/><g transform="rotate(-6 130 110)"><rect x="50" y="40" width="160" height="130" rx="6" fill="#fffaf0"/><rect x="62" y="52" width="136" height="80" fill="#e9d8b4"/><circle cx="100" cy="92" r="16" fill="#d7263d"/><circle cx="160" cy="92" r="16" fill="#1f6b4a"/><text x="130" y="156" text-anchor="middle" font-family="Georgia,serif" font-size="11" fill="#7a1f2b">A Merry Christmas</text></g><g transform="rotate(5 290 110)"><rect x="230" y="36" width="120" height="150" rx="4" fill="#1f4e3a"/><rect x="236" y="36" width="6" height="150" fill="#163a2b"/><text x="292" y="96" text-anchor="middle" font-family="Georgia,serif" font-size="14" fill="#ffcc4d">A</text><text x="292" y="114" text-anchor="middle" font-family="Georgia,serif" font-size="14" fill="#ffcc4d">Christmas</text><text x="292" y="132" text-anchor="middle" font-family="Georgia,serif" font-size="14" fill="#ffcc4d">Carol</text><text x="292" y="168" text-anchor="middle" font-family="Georgia,serif" font-size="10" fill="#e8d9a8">1843</text></g></svg>`,
    today: `<svg viewBox="0 0 400 220" aria-hidden="true"><defs><linearGradient id="g8" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9a5a"/><stop offset="1" stop-color="#6a3aa8"/></linearGradient></defs><rect width="400" height="220" fill="url(#g8)"/><rect y="176" width="400" height="44" fill="#3b2a1f"/><g stroke="#4a2e1a" stroke-width="7" fill="none"><path d="M50 176q-4-70 10-110"/><path d="M350 176q6-70-8-110"/></g><g fill="#1f6b4a"><path d="M60 66q-40-6-50 16q30-14 50-16zM60 66q40-10 54 10q-34-10-54-10zM60 66q-14-30-40-30q24 6 40 30zM60 66q20-30 46-26q-26 6-46 26z"/><path d="M342 66q-40-6-50 16q30-14 50-16zM342 66q40-10 54 10q-34-10-54-10zM342 66q-14-30-40-30q24 6 40 30zM342 66q20-30 46-26q-26 6-46 26z"/></g><rect x="150" y="100" width="100" height="76" fill="#f3ead8"/><path d="M140 104l60-46 60 46z" fill="#b23a2b"/><rect x="196" y="30" width="8" height="30" fill="#f3ead8"/><rect x="188" y="38" width="24" height="7" fill="#f3ead8"/><rect x="186" y="138" width="28" height="38" rx="14" fill="#6b4226"/><path d="M110 92q90 30 180 0" stroke="#fff" stroke-opacity=".5" fill="none"/><g><circle cx="125" cy="99" r="4" fill="#ffcc4d"/><circle cx="160" cy="106" r="4" fill="#ff4d6d"/><circle cx="200" cy="108" r="4" fill="#5ce1e6"/><circle cx="240" cy="106" r="4" fill="#9bff6b"/><circle cx="275" cy="99" r="4" fill="#ffcc4d"/></g><g><circle cx="96" cy="150" r="9" fill="#5a3a24"/><path d="M84 176q12-34 24 0z" fill="#008751"/><circle cx="118" cy="156" r="7" fill="#5a3a24"/><path d="M109 176q9-26 18 0z" fill="#ffcc4d"/><circle cx="290" cy="150" r="9" fill="#5a3a24"/><path d="M278 176q12-34 24 0z" fill="#d7263d"/><circle cx="312" cy="158" r="6" fill="#5a3a24"/><path d="M304 176q8-22 16 0z" fill="#fff"/></g></svg>`
  }
};
