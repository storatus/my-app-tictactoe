import type { Config } from 'tailwindcss';

export default {
    content: ['./src/**/*.{js,ts,jsx,tsx,mdx,md}'],
    theme: {
        extend: {
            colors: {
                'cell': '#0f3460',
            }
        },
    },
    plugins: [],
} satisfies Config;