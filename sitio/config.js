// Datos públicos de PostHog. Aquí NUNCA va la clave personal (phx_...), que solo se guarda como variable de entorno en Vercel.
window.LANDING = {
  token: 'phc_tCLGD5jSfSUasUXYzVGiomTdtg4py3KM9ZhWxvbkZUzt', // Project token: empieza por phc_
  host: 'https://us.i.posthog.com',     // Si el proyecto está en Europa: https://eu.i.posthog.com
  proyecto: '849868',                   // Número del proyecto (Project ID)
  encuestas: {                          // ID de cada encuesta creada en PostHog
    votos: '01a2b927-9720-0000-ad61-7eae3ded7093',
    encuesta: '01a2b927-98ed-0000-5500-5502a53ec4f8',
    contacto: '01a2b927-9b0a-0000-3538-d203555d2d69'
  },
  desde: '2026-12-28T03:05:52Z',        // Los votos anteriores son pruebas y no cuentan en los resultados
  version: '2'
};
