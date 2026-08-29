const URL_BASE = "http://localhost:3000";
const buttonCadastro = document.querySelector("#cadastrar");
const listaTimes = document.querySelector("#listaTimes");
class Time {
  constructor(nome, sigla, vitorias = 0, empates = 0, derrotas = 0) {
    this.nome = nome;
    this.sigla = sigla;
    this.vitorias = Number(vitorias);
    this.empates = Number(empates);
    this.derrotas = Number(derrotas);
    this.golspro = 0;
    this.golscontra = 0;
    this.saldoGols = 0;
    this.pontos = 0;
  }
  calcularPontos(golspro = 0, golscontra = 0) {
    this.pontos = this.vitorias * 3 + this.empates;
    this.golspro += Number(golspro);
    this.golscontra += Number(golscontra);
    this.saldoGols = this.golspro - this.golscontra;
  }
  toString() {
    return `Time: ${this.nome} (${this.sigla}) - Vitórias: ${this.vitorias}, Empates: ${this.empates}, Derrotas: ${this.derrotas}, Pontos: ${this.pontos}`;
  }
}
class Champmanager {
  constructor() {
    this.times = [];
    this.partidas = [];
  }
  async getAll() {
    try {
      const response = await fetch(`${URL_BASE}/Time`);
      if (!response.ok) {
        throw new Error(`Erro HTTP: ${response.status}`);
      }
      const data = await response.json();
      return data;
    } catch (error) {
      alert(error.message);
      return [];
    }
  }
  async getAllPartidas() {
    try {
      const response = await fetch(`${URL_BASE}/Partida`);
      if (!response.ok) {
        throw new Error(`Erro HTTP: ${response.status}`);
      }
      const data = await response.json();
      return data;
    } catch (error) {
      alert(error.message);
      return [];
    }
  }
  async carregarTimes() {
    this.times = [];
    const data = await this.getAll();
    data.forEach((el) => {
      const time = new Time(
        el.name,
        el.sigla,
        el.vitorias,
        el.empates,
        el.derrota,
      );
      time.golspro = Number(el.golsPro);
      time.golscontra = Number(el.golsContra);
      time.saldoGols = Number(el.saldoDeGols);
      time.pontos = Number(el.pontos);
      this.times.push(time);
    });
    this.atualizarLista();
    this.atualizarSelects();
    this.atualizarClassificacao();
  }
  async carregarPartidas() {
    this.partidas = [];
    const data = await this.getAllPartidas();
    data.forEach((el) => {
      this.partidas.push(el);
    });
    this.atualizarHistorico();
  }
  listarTimes(time) {
    const tr = document.createElement("tr");
    const tdNome = document.createElement("td");
    const tdSigla = document.createElement("td");
    const tdBotoes = document.createElement("td");
    const btnRemover = document.createElement("button");
    btnRemover.textContent = "Remover";
    btnRemover.classList.add("btnRemover");
    tdNome.textContent = time.nome;
    tdSigla.textContent = time.sigla;
    tdBotoes.appendChild(btnRemover);
    tr.appendChild(tdNome);
    tr.appendChild(tdSigla);
    tr.appendChild(tdBotoes);
    listaTimes.appendChild(tr);
  }
  atualizarLista() {
    listaTimes.innerHTML = `                 <tr>                     <th>Nome do time</th>                     <th>Sigla do time</th>                     <th>Opções</th>                 </tr>
            `;
    this.times.forEach((time) => {
      this.listarTimes(time);
    });
  }
  async adicionarTime(nome, sigla, vitorias = 0, empates = 0, derrotas = 0) {
    for (let t = 0; t < this.times.length; t++) {
      if (
        this.times[t].nome.toLowerCase() === nome.toLowerCase() ||
        this.times[t].sigla.toLowerCase() === sigla.toLowerCase()
      ) {
        return alert("Time já cadastrado!");
      }
    }
    const time = new Time(nome, sigla, vitorias, empates, derrotas);
    time.calcularPontos();
    try {
      const response = await fetch(`${URL_BASE}/Time`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: time.sigla,
          name: time.nome,
          sigla: time.sigla,
          vitorias: time.vitorias,
          empates: time.empates,
          derrota: time.derrotas,
          golsPro: time.golspro,
          golsContra: time.golscontra,
          saldoDeGols: time.saldoGols,
          pontos: time.pontos,
        }),
      });
      if (!response.ok) {
        throw new Error(`Erro HTTP: ${response.status}`);
      }
      this.times.push(time);
      this.atualizarLista();
      this.atualizarSelects();
      this.atualizarClassificacao();
    } catch (error) {
      alert(error.message);
    }
  }
  adicionarOpSelect(time) {
    const selectTime1 = document.querySelector("#time1");
    const selectTime2 = document.querySelector("#time2");
    const option1 = document.createElement("option");
    option1.value = time.sigla;
    option1.textContent = time.nome;
    const option2 = document.createElement("option");
    option2.value = time.sigla;
    option2.textContent = time.nome;
    selectTime1.appendChild(option1);
    selectTime2.appendChild(option2);
  }
  atualizarSelects() {
    const select1 = document.querySelector("#time1");
    const select2 = document.querySelector("#time2");
    select1.innerHTML = '<option value="">Selecione</option>';
    select2.innerHTML = '<option value="">Selecione</option>';
    this.times.forEach((time) => {
      const op1 = document.createElement("option");
      op1.value = time.sigla;
      op1.textContent = time.nome;
      const op2 = op1.cloneNode(true);
      select1.appendChild(op1);
      select2.appendChild(op2);
    });
  }
  async patchTime(sigla, time) {
    try {
      const response = await fetch(`${URL_BASE}/Time/${sigla}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: time.nome,
          sigla: time.sigla,
          vitorias: time.vitorias,
          empates: time.empates,
          derrota: time.derrotas,
          golsPro: time.golspro,
          golsContra: time.golscontra,
          saldoDeGols: time.saldoGols,
          pontos: time.pontos,
        }),
      });
      if (!response.ok) {
        throw new Error(`Erro HTTP: ${response.status}`);
      }
      const data = await response.json();
      return data;
    } catch (error) {
      alert(error.message);
    }
  }
  async deletarTime(sigla) {
    try {
      const response = await fetch(`${URL_BASE}/Time/${sigla}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        throw new Error(`Erro HTTP: ${response.status}`);
      }
      this.times = this.times.filter((time) => time.sigla !== sigla);
      this.atualizarLista();
      this.atualizarSelects();
      this.atualizarClassificacao();
    } catch (error) {
      alert(error.message);
    }
  }
  atualizarClassificacao() {
    const tabelaClassificacao = [...this.times];
    tabelaClassificacao.sort((a, b) => {
      if (b.pontos !== a.pontos) return b.pontos - a.pontos;
      if (b.saldoGols !== a.saldoGols) return b.saldoGols - a.saldoGols;
      if (b.golspro !== a.golspro) return b.golspro - a.golspro;
      return a.nome.localeCompare(b.nome);
    });
    const tabela = document.querySelector("#clasificacao");
    tabela.innerHTML = `             <tr>                 <th>Posição</th>                 <th>Nome do time</th>                 <th>Jogos disputados</th>                 <th>Vitórias</th>                 <th>Empates</th>                 <th>Derrotas</th>                 <th>Gols pró</th>                 <th>Gols contra</th>                 <th>Saldo de gols</th>                 <th>Pontuação total</th>             </tr>
        `;
    tabelaClassificacao.forEach((time, index) => {
      const tr = document.createElement("tr");
      if (index === 0) {
        tr.classList.add("lider");
      }
      if (index === tabelaClassificacao.length - 1) {
        tr.classList.add("lanterna");
      }
      tr.innerHTML = `                 <td>${index + 1}</td>                 <td>${time.nome}</td>                 <td>${time.vitorias + time.empates + time.derrotas}</td>                 <td>${time.vitorias}</td>                 <td>${time.empates}</td>                 <td>${time.derrotas}</td>                 <td>${time.golspro}</td>                 <td>${time.golscontra}</td>                 <td>${time.saldoGols}</td>                 <td>${time.pontos}</td>
            `;
      tabela.appendChild(tr);
    });
  }
  async adicionarPartida(time1, golsTime1, time2, golsTime2) {
    try {
      const response = await fetch(`${URL_BASE}/Partida`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          time1: time1,
          golsTime1: Number(golsTime1),
          time2: time2,
          golsTime2: Number(golsTime2),
        }),
      });
      if (!response.ok) {
        throw new Error(`Erro HTTP: ${response.status}`);
      }
      const data = await response.json();
      this.partidas.push(data);
      return data;
    } catch (error) {
      alert(error.message);
    }
  }
  atualizarHistorico() {
    const historico = document.querySelector("#Historico_partidas");
    historico.innerHTML = "";
    this.partidas.forEach((partida) => {
      historico.innerHTML += `                 <tr>                     <td>${partida.time1}</td>                     <td>${partida.golsTime1}</td>                     <td>X</td>                     <td>${partida.golsTime2}</td>                     <td>${partida.time2}</td>                 </tr>
            `;
    });
  }
  async registrarPartida(time1, time2, golsTime1, golsTime2) {
    if (golsTime1 < 0 || golsTime2 < 0) {
      return alert("O número de gols não pode ser negativo!");
    } else if (isNaN(golsTime1) || isNaN(golsTime2)) {
      return alert("Por favor, insira valores numéricos válidos para os gols.");
    } else {
      const t1 = this.times.find((t) => t.sigla === time1);
      const t2 = this.times.find((t) => t.sigla === time2);
      if (t1 && t2) {
        if (t1 === t2) {
          return alert("Selecione dois times diferentes!");
        }
        if (golsTime1 > golsTime2) {
          t1.vitorias++;
          t2.derrotas++;
        } else if (golsTime1 === golsTime2) {
          t1.empates++;
          t2.empates++;
        } else {
          t1.derrotas++;
          t2.vitorias++;
        }
        t1.calcularPontos(Number(golsTime1), Number(golsTime2));
        t2.calcularPontos(Number(golsTime2), Number(golsTime1));
        await this.patchTime(t1.sigla, t1);
        await this.patchTime(t2.sigla, t2);
        await this.adicionarPartida(time1, golsTime1, time2, golsTime2);
        this.atualizarClassificacao();
        this.atualizarHistorico();
      } else {
        if (!t1) {
          alert(`Time ${time1} não encontrado!`);
        } else if (!t2) {
          alert(`Time ${time2} não encontrado!`);
        }
      }
    }
  }
}
const manager = new Champmanager();
const formulario = document.querySelector("#cadastroTimes");
formulario.addEventListener("submit", async (e) => {
  e.preventDefault();
  const nome = document.querySelector("#nome");
  const sigla = document.querySelector("#sigla");
  if (nome.value && sigla.value) {
    await manager.adicionarTime(nome.value, sigla.value);
    nome.value = "";
    sigla.value = "";
  } else {
    alert("Preencha todos os campos");
  }
});
const tabela = document.querySelector("#listaTimes");
tabela.addEventListener("click", async (e) => {
  if (!e.target.classList.contains("btnRemover")) return;
  const linha = e.target.closest("tr");
  const sigla = linha.cells[1].textContent;
  await manager.deletarTime(sigla);
});
const registrar = document.querySelector("#registrar");
registrar.addEventListener("click", async () => {
  const time1 = document.querySelector("#time1").value;
  const time2 = document.querySelector("#time2").value;
  const gols1 = document.querySelector("#gols1").value;
  const gols2 = document.querySelector("#gols2").value;
  if (
    !time1 ||
    !time2 ||
    isNaN(gols1) ||
    isNaN(gols2) ||
    gols1 < 0 ||
    gols2 < 0 ||
    gols1 === "" ||
    gols2 === ""
  ) {
    return alert("Preencha todos os campos corretamente!");
  } else {
    await manager.registrarPartida(time1, time2, Number(gols1), Number(gols2));
    document.querySelector("#gols1").value = "";
    document.querySelector("#gols2").value = "";
  }
  manager.atualizarClassificacao();
});
const sectionCadastro = document.querySelector("#cadastro");
const sectionRegPartidas = document.querySelector("#regPartidas");
const sectionClassificacao = document.querySelector("#tabelaClassificacao");
const linkCadastro = document.querySelector("#linkforcadastro");
const linkRegPartidas = document.querySelector("#linkforregPartidas");
const linkClassificacao = document.querySelector("#linkfortabelaClassificacao");
linkCadastro.addEventListener("click", () => {
  sectionCadastro.style.display = "block";
  sectionRegPartidas.style.display = "none";
  sectionClassificacao.style.display = "none";
});
linkRegPartidas.addEventListener("click", () => {
  sectionCadastro.style.display = "none";
  sectionRegPartidas.style.display = "block";
  sectionClassificacao.style.display = "none";
});
linkClassificacao.addEventListener("click", () => {
  sectionCadastro.style.display = "none";
  sectionRegPartidas.style.display = "none";
  sectionClassificacao.style.display = "block";
});
manager.carregarTimes();
manager.carregarPartidas();
