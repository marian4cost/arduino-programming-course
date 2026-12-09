import './globals.css';
import './electronics-upgrade.css';
import './activity-standard.css';
import './learning/learning.css';

export const metadata = {
  title: 'Lab de minicursos | Mariana da Costa Lisboa',
  description: 'Minicursos de programação para Arduino e eletrônica com aulas, exercícios e bancadas interativas.',
};

export default function RootLayout({ children }) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
