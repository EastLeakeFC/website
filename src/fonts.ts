// The site's three typefaces, served from this origin rather than Google
// Fonts, so a visit sends no one's IP address to Google and the CSP needs no
// third-party font hosts. Only the weights the CSS uses. Each file carries
// unicode-range rules, so a browser downloads only the scripts a page needs.
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/inter/800.css';
import '@fontsource/plus-jakarta-sans/500.css';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/plus-jakarta-sans/700.css';
import '@fontsource/plus-jakarta-sans/800.css';
import '@fontsource/caveat/600.css';
