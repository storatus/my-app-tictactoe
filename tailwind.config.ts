import type { Config } from 'tailwindcss';

export default {
    content: ['./src/**/*.{js,ts,jsx,tsx,mdx,md}'],
    theme: {
        extend: {
            colors: {
                'cell': '#0f3460',
                "cell-light": "#1a4a7a"
            }
        },
    },
    plugins: [],
} satisfies Config;