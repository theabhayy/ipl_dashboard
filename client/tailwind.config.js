/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: '#1e3a8a', // IPL Blue-ish
                secondary: '#f59e0b', // IPL Orange-ish
                dark: '#0f172a',
                card: '#1e293b',
            }
        },
    },
    plugins: [],
}
