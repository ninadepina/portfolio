/*
 * ADD A PROJECT: copy one entry below, change the slug and the text.
 * It is then live at  project.html?p=<slug>
 * Optional fields (cover, metrics, gallery, client, links) can simply be left out.
 */
export interface ProjectLink {
  label: string;
  href: string;
}
export interface ProjectImage {
  src: string;
  alt: string;
  caption?: string;
}
export interface Project {
  slug: string; // used in the URL
  title: string;
  kind: string; // e.g. "Web app", "Brand identity", "Poster"
  year: string;
  role: string;
  client?: string;
  summary: string; // one or two sentences under the title
  stack: string[]; // tools / technologies
  links?: ProjectLink[]; // live site, repo, case study PDF, ...
  cover?: ProjectImage | ProjectImage[]; // big preview image (put files in /assets)
  metrics?: { value: string; label: string }[];
  sections: { title: string; body: string[] }[]; // each string = one paragraph
  gallery?: ProjectImage[];
}

export const projects: Project[] = [
  {
    slug: 'advent-calendar',
    title: 'Advent calendar',
    kind: 'Web app',
    year: '2026',
    role: 'Design, Development',
    summary:
      'An interactive advent calendar featuring 24 personalised surprises. Each day reveals a country-themed clue and a corresponding gift.',
    stack: ['TypeScript', 'CSS', 'HTML'],
    links: [
      { label: '$ git clone', href: 'https://github.com/ninadepina/adventskalender' },
      { label: '↗ live demo', href: 'https://adventskalender-nine-teal.vercel.app/' },
    ],
    cover: [
      {
        src: '/assets/advent-home.png',
        alt: 'Advent calendar homepage displaying 24 numbered doors.',
      },
      {
        src: '/assets/advent-date.png',
        alt: 'Opened advent calendar door revealing the surprise for the selected day.',
      },
    ],
    sections: [
      {
        title: 'Overview',
        body: [
          'A personalised digital advent calendar designed around 24 daily surprises. Each door represents a different country and contains a clue that gives a hint about the gift behind it.',
        ],
      },
      {
        title: 'Features',
        body: [
          'An interactive calendar with 24 individually styled doors. Opening a door reveals a country, its flag and a short clue related to the surprise.',
        ],
      },
      {
        title: 'Approach',
        body: [
          'Designed and developed the calendar using TypeScript, HTML and CSS. Each door is generated from a central data structure, making it easy to customise its appearance, country and accompanying text.',
          'Used different colours, patterns and decorative elements to give the calendar a playful Christmas-inspired look while keeping the experience consistent.',
        ],
      },
    ],
  },
  {
    slug: 'hitster',
    title: 'Hitster',
    kind: 'Web app',
    year: '2025',
    role: 'Design, Development',
    summary:
      'A digital companion to the Hitster music game, featuring Spotify scannables, game overviews and interactive cards.',
    stack: ['JavaScript', 'Svelte', 'CSS', 'HTML'],
    links: [
      { label: '$ git clone', href: 'https://github.com/ninadepina/dss-hitster' },
      { label: '↗ live demo', href: 'https://dss-hitster.vercel.app/' },
    ],
    cover: [
      {
        src: '/assets/hitster.png',
        alt: 'Hitster web application homepage showing the available game options.',
      },
      {
        src: '/assets/hitster-card--closed.png',
        alt: 'Hitster music card displayed with its QR code ready to be scanned.',
      },
      {
        src: '/assets/hitster-card--shown.png',
        alt: 'Revealed Hitster music card displaying the song information.',
      },
    ],
    sections: [
      {
        title: 'Overview',
        body: [
          'A web application created around the Hitster music game for DSS. The application brings together the different parts of the game in one place, making it easier to access game information and play together.',
        ],
      },
      {
        title: 'Features',
        body: [
          'Includes an introduction to the game, an overview of the available content and a dedicated game interface. Spotify scannables connect the physical music cards to their corresponding songs.',
          'Also includes custom cards, adding another way to play and interact with the music.',
        ],
      },
      {
        title: 'Approach',
        body: [
          'Designed and developed the application using Svelte and JavaScript. Structured the application into separate pages for the home screen, instructions, overview and game interface.',
          'Focused on creating a clear and accessible interface that makes the different game features easy to navigate and use.',
        ],
      },
    ],
  },
  {
    slug: 'tictactoe',
    title: 'Tic Tac Toe',
    kind: 'Web app',
    year: '2023',
    role: 'Design, Development',
    summary:
      'A real-time multiplayer web application where players can create rooms, chat and challenge each other to a game of Tic Tac Toe.',
    stack: ['JavaScript', 'Node.js', 'Socket.IO', 'Handlebars', 'CSS'],
    links: [
      { label: '$ git clone', href: 'https://github.com/ninadepina/tic-tac-toe' },
      { label: '↗ live demo', href: 'https://tic-tac-toe-vlg4.onrender.com/' },
    ],
    cover: [
      {
        src: '/assets/tictactoe-home.png',
        alt: 'Tic Tac Toe game startscreen.',
      },
      {
        src: '/assets/tictactoe-game.png',
        alt: 'Tic Tac Toe game interface showing the game board and player controls',
      },
    ],
    sections: [
      {
        title: 'Overview',
        body: [
          'A real-time multiplayer web application built with Node.js and Socket.IO. Players can create or join rooms, choose a username and chat with other players. Once a room has two or more players, a game of Tic Tac Toe can begin.',
          'When more than two players are in a room, two players are randomly selected to play against each other.',
        ],
      },
      {
        title: 'Features',
        body: [
          'Create and join rooms, chat with other players and play Tic Tac Toe in real time. Players can switch turns, restart games and leave rooms. Game information is stored through Socket.IO to keep both players synchronised.',
        ],
      },
      {
        title: 'Approach',
        body: [
          'Built a server-side application using Node.js and Socket.IO to handle real-time communication between players. Handlebars was used for dynamic page rendering, with separate room and game functionality.',
          'Designed and developed the landing page and room interface, focusing on making it easy to join a room, communicate and start playing.',
        ],
      },
    ],
  },
];
