import '../css/tailwind.css';
import '../css/base.css';
import '../css/components.css';

import { initStarfield } from './modules/starfield.js';
import { initNavigation } from './modules/navigation.js';
import { initExpeditions } from './modules/expeditions.js';
import { initTicket } from './modules/ticket.js';
import { initGameModal } from './modules/game-modal.js';

initStarfield(document.getElementById('starfield-canvas'));
initNavigation();
initTicket();       // zuerst: füllt das Ziel-Dropdown
initExpeditions();  // nutzt setDestination() aus dem Ticket-Modul
initGameModal();
