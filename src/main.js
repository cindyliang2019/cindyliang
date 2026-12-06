import './style.css';
import { gsap } from 'gsap';

gsap.from('.title', { y: 40, opacity: 0, duration: 1, ease: 'power3.out' });
gsap.to('.box', { rotation: 360, duration: 2, repeat: -1, ease: 'none' });
