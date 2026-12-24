// Na versão HTML, o lembrete é gerado no navegador. Nada sai do dispositivo.
(() => {
  'use strict';

  const form = document.querySelector('#visita form');
  const { modelo, data, hora } = form.elements;
  const modelos = new Map(Array.from(modelo.options, (item) => [item.value, item.text]));
  const horarios = new Set(Array.from(hora.options, (item) => item.value).filter(Boolean));
  const brasilia = new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hourCycle: 'h23',
    hour: '2-digit',
    minute: '2-digit',
  });

  // Obtém data e hora de Brasília mesmo quando o aparelho está em outro fuso.
  function local(instante) {
    const partes = Object.fromEntries(
      brasilia.formatToParts(instante).map(({ type, value }) => [type, value]),
    );
    return Date.UTC(partes.year, partes.month - 1, partes.day, partes.hour, partes.minute);
  }

  const dia = 86400000;
  function limites() {
    const hoje = Math.floor(local(Date.now()) / dia) * dia;
    data.min = new Date(hoje + dia).toISOString().slice(0, 10);
    data.max = new Date(hoje + 90 * dia).toISOString().slice(0, 10);
  }
  limites();
  window.addEventListener('pageshow', limites);
  form.addEventListener('focusin', limites);

  function calendario(ms) {
    return new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  }

  form.addEventListener('submit', (evento) => {
    evento.preventDefault();
    limites();
    if (!form.reportValidity() || !modelos.has(modelo.value) || !horarios.has(hora.value)) return;
    if (data.valueAsDate.getUTCDay() === 0) {
      data.setCustomValidity('A loja fecha aos domingos. Escolha outra data.');
      data.reportValidity();
      return;
    }

    const horario = Date.parse(data.value + 'T' + hora.value + ':00Z');
    const inicio = horario + (horario - local(horario));
    const titulo = modelos.get(modelo.value).replace(/[\\,;]/g, '\\$&').replace(/\r?\n/g, '\\n');
    const linhas = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Apex//Visita de demonstracao//PT-BR',
      'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT',
      'UID:visita-' + modelo.value + '-' + calendario(inicio) + '@apex.invalid',
      'DTSTAMP:' + calendario(Date.now()),
      'DTSTART:' + calendario(inicio),
      'DTEND:' + calendario(inicio + 3600000),
      'SUMMARY:Apex | Visita de demonstração — ' + titulo,
      'DESCRIPTION:Lembrete de demonstração. Nenhuma reserva foi feita.',
      'STATUS:TENTATIVE',
      'END:VEVENT',
      'END:VCALENDAR',
      '',
    ];
    const arquivo = new Blob([linhas.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(arquivo);
    link.download = 'apex-' + modelo.value + '-' + data.value + '.ics';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  });

  // O carrossel também atualiza os links de fallback a cada troca de carro.
  const ancoras = new MutationObserver((mudancas) => {
    for (const { target } of mudancas) {
      if (target.getAttribute('href') !== '#inicio') target.setAttribute('href', '#inicio');
    }
  });
  document.querySelectorAll('[data-step]').forEach((link) => {
    ancoras.observe(link, { attributes: true, attributeFilter: ['href'] });
  });
})();
