# Véspera

RPG de ação 3D em mundo aberto que roda no navegador, sozinho ou em co-op com amigos. Não precisa instalar nada nem criar conta.

Dez mil pessoas presas em um mundo que não deixa ninguém sair. A única saída fica no alto da torre.

![A igreja, onde a sua classe é revelada](imagens/cerimonia.jpg)

## O jogo

- **7 andares**, cada um com cenário, monstros, chefe e missões próprios. Algumas missões são escondidas.
- **7 classes** reveladas em uma cerimônia: guerreiro, assassino, arqueiro, mago, sacerdote, xamã e herói (1% de chance).
- **252 evoluções.** Nos níveis 10, 16, 22, 28 e 34 você escolhe 1 de 3 caminhos. Ninguém sabe o que vai aparecer.
- Atributos, equipamentos com raridade, loja, ferreiro e uma companheira de luta.
- **Co-op** para até 5 jogadores, com código de sala.
- Joga no computador e no celular, com controles de toque.

![Oito das evoluções](imagens/evolucoes.jpg)
![Andares 2, 3 e 4](imagens/andares-2-3-4.jpg)

## Como jogar

Baixe o projeto (**Code > Download ZIP**), extraia e abra o `index.html` no Chrome, Edge ou Firefox.

| Tecla | Ação |
|---|---|
| WASD, Shift | andar, correr |
| Mouse, clique | câmera, atacar |
| Botão direito | defender na hora do golpe |
| Espaço, F | esquivar, pular |
| 1 a 4 | habilidades |
| Tab | travar a mira |
| Q, E | curar, interagir |
| I, C, J | mochila, ficha, diário |
| T | ir até o amigo |
| Esc | pausar e voltar |

O progresso fica salvo no próprio navegador.

## Jogar com amigos

1. Todos precisam da mesma versão do jogo.
2. Um jogador clica em **Jogar online**, cria a sala e manda o código.
3. Os outros digitam o código e pedem para entrar. O dono da sala aceita cada um.

A sala fecha quando o dono sai. A conexão é direta entre os jogadores, que podem ver o IP uns dos outros. Entre só em salas de quem você conhece.

## Tecnologia

JavaScript puro, sem etapa de build. Personagens, cenários, efeitos e música são gerados por código.

- [Three.js](https://threejs.org), licença MIT
- [PeerJS](https://peerjs.com), licença MIT
- Fontes Saira e Saira Condensed, pelo Google Fonts

## Licença

[MIT](LICENSE)
