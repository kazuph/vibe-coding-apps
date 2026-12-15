if (new URLSearchParams(location.search).get('mode') === 'hangar') {
  const { default: template } = await import('./hangar.html?raw')
  document.body.innerHTML = template
  await import('./hangar.js')
} else await import('./pilot.js')
