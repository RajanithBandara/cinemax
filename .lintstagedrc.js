module.exports = {
  'frontend/**/*.{js,jsx,ts,tsx}': (filenames) => {
    const files = filenames.map(f => f.replace(/\\/g, '/')).join(' ');
    return `powershell -Command "cd frontend; npx eslint ${files}"`;
  },
};

