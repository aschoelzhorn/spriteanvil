(function () {
    const key = 'spriteanvil.theme';

    function applyTheme(theme) {
        const light = theme === 'light';
        document.documentElement.dataset.theme = light ? 'light' : 'dark';
        document.querySelectorAll('.theme-toggle').forEach(button => {
            const nextTheme = light ? 'dark' : 'light';
            button.setAttribute('aria-label', `Switch to ${nextTheme} theme`);
            button.querySelector('.theme-toggle-label').textContent = light ? 'Dark mode' : 'Light mode';
        });
    }

    try {
        applyTheme(localStorage.getItem(key));
    } catch (error) {
        console.warn('Could not read the saved theme:', error);
        applyTheme('dark');
    }

    document.addEventListener('DOMContentLoaded', () => {
        applyTheme(document.documentElement.dataset.theme);
        document.querySelectorAll('.theme-toggle').forEach(button => {
            button.addEventListener('click', () => {
                const theme = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
                applyTheme(theme);
                try {
                    localStorage.setItem(key, theme);
                } catch (error) {
                    console.warn('Could not save the theme:', error);
                }
            });
        });
    });

    window.addEventListener('storage', event => {
        if (event.key === key || event.key === null) applyTheme(event.newValue);
    });
})();
