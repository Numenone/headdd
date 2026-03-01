

## Dashboard de Analytics dos IAGentes DryWash

### Visão Geral
Um painel de controle com a identidade visual da DryWash (tons de azul) para monitorar o desempenho das IAs de atendimento. Cada agente terá seu próprio espaço de análise, com um seletor para alternar entre eles.

---

### 1. Estrutura Principal
- **Sidebar** com a logo DryWash e lista de agentes (Lídia + outros), permitindo trocar de agente com um clique
- **Header** mostrando o agente selecionado, período de análise (filtro de data) e indicadores rápidos
- **Área principal** com os painéis de insights organizados em abas/seções

---

### 2. Painel de Volume e Fluxo
- **Total de conversas** no período (com comparativo ao período anterior)
- **Gráfico de linha** mostrando volume de mensagens por dia/semana
- **Horários de pico** — heatmap mostrando dias da semana × horários com maior volume
- **Tempo médio de conversa** e **média de mensagens por conversa**
- **Distribuição por canal** (se aplicável)

### 3. Painel de Conversão e Abandono
- **Funil de atendimento**: Início → Identificação de necessidade → Coleta de dados → Encaminhamento ao especialista
- **Taxa de finalização** — % de conversas que chegaram ao encaminhamento para especialista
- **Momento de abandono** — gráfico mostrando em qual etapa do fluxo o cliente abandona
- **Motivos de abandono** — categorias mais comuns (desistiu, não respondeu, fora do escopo)
- **Tempo médio até abandono**

### 4. Painel de Produtos e Serviços
- **Ranking dos serviços mais procurados** (películas, reparo, estética, etc.)
- **Distribuição por fluxo de atendimento** (gráfico de pizza/barras: reparo, película, estética, franquia, etc.)
- **Top películas mais pedidas** (Antivandalismo, Thermotech, Nanotech, Protech, PPF)
- **Categorias de veículos** (pequeno, médio, grande) mais atendidos
- **Unidades mais procuradas**

### 5. Painel de Sentimento e Tensão
- **Indicador de satisfação** — análise do tom das conversas
- **Momentos de tensão** — identificação de conversas com linguagem de frustração/insistência
- **Conversas que geraram reclamação** vs. conversas normais
- **Nuvem de palavras** com termos mais frequentes nas conversas

### 6. Lista de Conversas
- Tabela com as últimas conversas, mostrando: nome do cliente, fluxo identificado, status (finalizada/abandonada), duração, sentimento
- Possibilidade de clicar numa conversa para ver o histórico completo

---

### Dados Iniciais
Começaremos com **dados mock realistas** baseados nos fluxos da Lídia (reparo, película, estética, etc.), simulando ~500 conversas com diferentes cenários. A estrutura será preparada para fácil conexão com sua REST API posteriormente.

### Design
- Cores da marca DryWash (azul principal, branco, cinza)
- Cards com bordas suaves e gráficos coloridos por categoria
- Layout responsivo (desktop prioritário)
- Identidade profissional e limpa

