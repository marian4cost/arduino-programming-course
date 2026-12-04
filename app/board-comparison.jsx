const boards = [
  {
    name: 'Arduino Uno R3',
    platform: 'Microcontrolador ATmega328P · 8 bits',
    voltage: '5 V',
    example: 'É a placa usada nas bancadas deste curso. Lê sensores em A0 e controla o brilho de um LED com PWM em D9.',
    url: 'https://docs.arduino.cc/hardware/uno-rev3/',
  },
  {
    name: 'Arduino Uno R4',
    platform: 'Microcontrolador Renesas RA4M1 · 32 bits',
    voltage: '5 V',
    example: 'No Minima, A0 também pode gerar uma tensão por um conversor digital-analógico (DAC). O modelo R4 WiFi acrescenta conexão sem fio.',
    url: 'https://docs.arduino.cc/hardware/uno-r4-minima/',
  },
  {
    name: 'ESP32 DevKitC',
    platform: 'Placa com microcontrolador da família ESP32',
    voltage: '3,3 V',
    example: 'Pode ler um sensor e enviar os dados pela rede com Wi-Fi integrado. O ESP32 clássico também oferece Bluetooth.',
    url: 'https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32/esp32-devkitc/user_guide.html',
  },
  {
    name: 'Raspberry Pi Pico',
    platform: 'Microcontrolador RP2040 na Pico original',
    voltage: '3,3 V',
    example: 'Pode executar um programa de controle e ler um potenciômetro, inclusive com MicroPython.',
    url: 'https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html',
  },
  {
    name: 'Raspberry Pi 5',
    platform: 'Microcomputador de placa única com Broadcom BCM2712',
    voltage: '3,3 V',
    example: 'Pode rodar Raspberry Pi OS, abrir um navegador e hospedar um painel para exibir medições.',
    url: 'https://www.raspberrypi.com/documentation/computers/sbcs.html#raspberry-pi-5',
  },
];

export default function BoardComparison({ title }) {
  return <article className="board-comparison">
    <h1>{title}</h1>
    <div className="board-definitions">
      <section className="card">
        <h2>Microcontrolador</h2>
        <p>Reúne processador, memória e periféricos em um chip. Costuma executar um programa voltado a uma tarefa, como ler um botão e comandar LEDs. Arduino Uno, ESP32 DevKitC e Pico são placas que usam esse tipo de chip.</p>
      </section>
      <section className="card">
        <h2>Microcomputador</h2>
        <p>É um computador de uso geral. O Pi 5 reúne processador, memória e interfaces numa placa e costuma rodar um sistema operacional, como o Raspberry Pi OS, para executar vários aplicativos.</p>
      </section>
    </div>
    <div className="theory-table-wrap">
      <table className="theory-table">
        <caption>Placas, níveis lógicos dos pinos e exemplos de uso</caption>
        <thead><tr><th scope="col">Placa</th><th scope="col">O que ela usa</th><th scope="col">Lógica dos pinos</th><th scope="col">Exemplo</th></tr></thead>
        <tbody>{boards.map(({ name, platform, voltage, example, url }) => <tr key={name}>
          <th scope="row"><a href={url}>{name}</a></th><td>{platform}</td><td className="board-voltage">{voltage}</td><td>{example}</td>
        </tr>)}</tbody>
      </table>
    </div>
    <aside className="everyday"><strong>Um projeto com as duas</strong>
      <p>O Uno pode ler o potenciômetro e enviar a leitura pela USB. O Pi 5 pode receber a mensagem e exibir o histórico no navegador. Ao adaptar o circuito, confira a pinagem e o nível lógico. Use adaptação de nível se precisar ligar um sinal de 5 V a uma entrada de 3,3 V.</p>
    </aside>
  </article>;
}
