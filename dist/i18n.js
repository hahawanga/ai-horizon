'use strict';
// Local UI catalog. Each row has a stable key then en, ja, ko, es, fr, de, pt.
window.I18n = (() => {
 const locales = {'zh-CN':'简体中文','zh-TW':'繁體中文',en:'English',ja:'日本語',ko:'한국어',es:'Español',fr:'Français',de:'Deutsch',pt:'Português'};
 const ids=Object.keys(locales), storeKey='ai:language';
 const selector=document.getElementById('language');
 for(const [code,label] of Object.entries(locales)){
   const option=new Option(label,code); option.lang=code; selector.add(option);
 }
 function resolve(code){
   const z=String(code||'').toLowerCase().replaceAll('_','-'), base=z.split('-')[0];
   if(base==='zh')return /-(hant|tw|hk|mo)\b/.test(z)&&!z.includes('-hans')?'zh-TW':'zh-CN';
   return Object.hasOwn(locales,base)?base:null;
 }
 let preferred;
 try{preferred=localStorage.getItem(storeKey)}catch{}
 const url=new URL(location.href);
 let lang=[url.searchParams.get('lang'),preferred,...(navigator.languages||[]),navigator.language].map(resolve).find(Boolean)||'en';
 function rows(table){
  const result=new Map();
  for(const line of table.split('\n')){
    const [key,...translations]=line.split('|');
    if(!key||translations.length!==7||result.has(key)||translations.some(v=>!v))throw Error('Invalid locale row: '+key);
    result.set(key,translations);
  }
  return result;
 }
 const words=rows(`界面语言|Language|言語|언어|Idioma|Langue|Sprache|Idioma
奇点档案|AI Horizon|AI ホライズン|AI 호라이즌|AI Horizon|AI Horizon|AI Horizon|AI Horizon
AI 末日预言录|AI Doomsday Forecasts|AI 終末予測アーカイブ|AI 종말 예측 기록|IA y fin del mundo|IA et fin du monde|KI und das Ende der Welt|IA e o fim da humanidade
追踪 AI 领袖的公开预测，查阅原始发言，核对哪些已经实现。|Explore what AI leaders predicted, read their original words and see what came true.|AI の第一人者の予測を原典と照らし合わせ、何が実現したかを確認できます。|AI 리더들의 예측과 원문을 살펴보고 무엇이 실현됐는지 확인하세요.|Consulta las predicciones de los líderes de la IA, sus fuentes y lo que se ha cumplido.|Retrouvez les prévisions des figures de l’IA, leurs sources et les résultats observés.|Was haben führende KI-Fachleute vorhergesagt? Lesen Sie die Quellen und prüfen Sie die Ergebnisse.|Confira as previsões dos líderes de IA, consulte as fontes e veja o que se concretizou.
浏览方式|Navigation|ナビゲーション|탐색|Navegación|Navigation|Navigation|Navegação
预言库|Forecasts|予測一覧|예측 목록|Predicciones|Prévisions|Prognosen|Previsões
每日动态|Daily news|最新情報|오늘의 소식|Novedades|Actualités|Aktuelles|Novidades
人物档案|People|人物一覧|인물|Personas|Profils|Personen|Pessoas
预言复盘|Results|検証結果|검증 결과|Resultados|Résultats|Ergebnisse|Resultados
时间轴|Timeline|年表|연표|Cronología|Chronologie|Zeitachse|Cronologia
来源索引|Sources|出典一覧|출처|Fuentes|Sources|Quellen|Fontes
我的收藏|Saved|お気に入り|저장 목록|Guardados|Favoris|Merkliste|Favoritos
收录说明|Methodology|収録方針|선정 기준|Metodología|Méthode|Methodik|Metodologia
条预言|forecasts|件の予測|개 예측|predicciones|prévisions|Prognosen|previsões
位人物|people|人|명|personas|personnes|Personen|pessoas
条已实现|came true|件実現|개 실현|aciertos|réalisées|eingetroffen|acertos
更新于|Updated|更新日|업데이트|Actualizado|Mise à jour|Stand|Atualizado
检索与筛选|Search and filters|検索と絞り込み|검색 및 필터|Búsqueda y filtros|Recherche et filtres|Suche und Filter|Pesquisa e filtros
预言主题|Topics|テーマ|주제|Temas|Thèmes|Themen|Temas
全部预言|All forecasts|すべて|전체|Todas|Toutes|Alle Prognosen|Todas
生存风险|Existential risk|存亡リスク|존립 위험|Riesgo existencial|Risque existentiel|Existenzrisiko|Risco existencial
就业冲击|Jobs|雇用への影響|일자리|Empleo|Emploi|Arbeitsmarkt|Emprego
技术突破|Breakthroughs|技術革新|기술 혁신|Avances|Avancées|Durchbrüche|Avanços
社会变革|Society|社会の変化|사회 변화|Sociedad|Société|Gesellschaft|Sociedade
安全隐患|Safety|安全性|안전|Seguridad|Sécurité|Sicherheit|Segurança
搜索预言、人物或机构|Forecast, person or lab|予測・人物・組織を検索|예측, 인물, 기관 검색|Buscar por tema, persona o entidad|Prévision, personne ou organisme|Prognose, Person oder Institut|Previsão, pessoa ou instituição
预测年份|Target year|予測対象年|대상 연도|Año previsto|Année cible|Zieljahr|Ano previsto
人物标签|Speaker|発言者|발언자|Autor|Auteur|Person|Autor
来源类型|Source type|出典の種類|출처 유형|Tipo de fuente|Type de source|Quellentyp|Tipo de fonte
核验状态|Status|検証状況|검증 상태|Estado|Statut|Status|Estado
更多筛选|More filters|詳細条件|추가 필터|Más filtros|Plus de filtres|Weitere Filter|Mais filtros
排序|Sort|並べ替え|정렬|Ordenar|Trier|Sortieren|Ordenar
卡片视图|Grid view|カード表示|카드 보기|Tarjetas|Grille|Kacheln|Cartões
列表视图|List view|リスト表示|목록 보기|Lista|Liste|Liste|Lista
发布年份|Year published|公開年|발표 연도|Año de publicación|Année de publication|Veröffentlichungsjahr|Ano de publicação
发言性质|Statement type|発言の種類|발언 유형|Tipo de declaración|Nature des propos|Aussageart|Tipo de declaração
来源核对|Source check|出典確認|출처 확인|Verificación de fuente|Vérification de la source|Quellenprüfung|Verificação da fonte
我的投票|My votes|自分の投票|내 투표|Mis votos|Mes votes|Meine Stimmen|Meus votos
导出筛选结果 CSV|Export results as CSV|絞り込み結果を CSV 出力|결과를 CSV로 저장|Exportar resultados en CSV|Exporter au format CSV|Als CSV exportieren|Exportar em CSV
全部|All|すべて|전체|Todo|Tout|Alle|Tudo
未定年|Unspecified|年の指定なし|연도 미정|Sin año|Sans année|Jahr offen|Sem ano
无明确期限|No deadline|期限なし|기한 없음|Sin plazo|Sans échéance|Ohne Frist|Sem prazo
到期待核验|Due for review|期限経過・未検証|검증 대기|Por verificar|À vérifier|Prüfung fällig|A verificar
追踪中|Tracking|追跡中|추적 중|En seguimiento|En suivi|Offen|Em análise
已实现|Came true|実現|실현됨|Cumplida|Réalisée|Eingetroffen|Confirmada
到期未实现|Missed deadline|期限内に未実現|기한 내 미실현|Fuera de plazo|Échéance manquée|Frist verpasst|Prazo perdido
部分实现|Partly true|一部実現|일부 실현|Parcial|Partielle|Teilweise|Parcial
证据不足|Inconclusive|証拠不十分|근거 부족|Sin pruebas suficientes|Preuves insuffisantes|Unklar|Inconclusiva
已查原文|Original checked|原典確認済み|원문 확인|Original verificado|Original consulté|Original geprüft|Original verificado
间接印证|Indirect evidence|間接確認|간접 확인|Prueba indirecta|Indice indirect|Indirekt belegt|Evidência indireta
前沿实验室|AI lab|AI 研究所|AI 연구소|Laboratorio de IA|Laboratoire d’IA|KI-Labor|Laboratório de IA
互联网公司|Tech company|IT 企業|기술 기업|Empresa tecnológica|Entreprise tech|Tech-Firma|Empresa de tecnologia
原始访谈|Interview|インタビュー|인터뷰|Entrevista|Entretien|Interview|Entrevista
个人博客|Personal blog|個人ブログ|개인 블로그|Blog personal|Blog personnel|Privater Blog|Blog pessoal
研究机构|Research institute|研究機関|연구 기관|Centro de investigación|Institut de recherche|Forschungsinstitut|Instituto de pesquisa
微博|Weibo|Weibo|웨이보|Weibo|Weibo|Weibo|Weibo
趋势外推|Trend projection|傾向の外挿|추세 전망|Proyección|Extrapolation|Trendprognose|Projeção
企业目标|Company goal|企業目標|기업 목표|Objetivo empresarial|Objectif d’entreprise|Unternehmensziel|Meta empresarial
概率预测|Probability estimate|確率予測|확률 예측|Estimación probabilística|Estimation de probabilité|Wahrscheinlichkeit|Estimativa de probabilidade
研究调查|Survey|調査|설문 조사|Encuesta|Enquête|Befragung|Pesquisa
风险预警|Risk warning|リスク警告|위험 경고|Alerta de riesgo|Alerte au risque|Risikowarnung|Alerta de risco
个人预测|Personal forecast|個人の予測|개인 예측|Predicción personal|Prévision individuelle|Persönliche Prognose|Previsão pessoal
情景推演|Scenario|シナリオ|시나리오|Escenario|Scénario|Szenario|Cenário
机构预测|Institutional forecast|組織の予測|기관 예측|Previsión institucional|Prévision institutionnelle|Institutsprognose|Previsão institucional
产品预告|Product forecast|製品予告|제품 예고|Anuncio de producto|Annonce de produit|Produktankündigung|Anúncio de produto
已投票|Voted|投票済み|투표함|Con voto|Vote effectué|Abgestimmt|Com voto
未投票|No vote|未投票|미투표|Sin voto|Sans vote|Keine Stimme|Sem voto
已复核|Reviewed by me|結果に投票済み|결과 투표함|Ya evaluadas|Déjà évaluées|Bewertet|Já avaliadas
相信|Believe|信じる|믿어요|Lo creo|J’y crois|Glaube ich|Acredito
不相信|Doubt|信じない|안 믿어요|Lo dudo|J’en doute|Zweifle daran|Duvido
实现了|Yes|実現した|실현됨|Sí|Oui|Ja|Sim
未实现|No|未実現|미실현|No|Non|Nein|Não
不确定|Unsure|不明|모름|No sé|Incertain|Unsicher|Não sei
连接中|Connecting|接続中|연결 중|Conectando|Connexion|Verbinde|Conectando
仅本机|Local only|端末のみ|이 기기만|Solo local|En local|Nur lokal|Só aqui
票|votes|票|표|votos|votes|Stimmen|votos
最新发布|Newest first|新しい順|최신순|Más recientes|Plus récentes|Neueste zuerst|Mais recentes
最早发布|Oldest first|古い順|오래된순|Más antiguas|Plus anciennes|Älteste zuerst|Mais antigas
期限由近到远|Earliest deadline|期限が早い順|기한순|Plazo más próximo|Échéance proche|Früheste Frist|Prazo mais próximo
资料最多|Most entries|件数順|항목 많은 순|Más entradas|Plus de fiches|Meiste Einträge|Mais registros
精选优先|Featured|おすすめ順|추천순|Destacadas|Sélection|Empfohlen|Destaques
预测时间|Target period|予測期間|예측 기간|Plazo|Période visée|Zeitraum|Período
发布时间|Published|公開日|발표일|Publicación|Publication|Veröffentlicht|Publicação
原文|Source|原文|원문|Fuente|Source|Quelle|Fonte
原始来源|Original source|原典|원 출처|Fuente original|Source originale|Originalquelle|Fonte original
清除筛选|Clear filters|条件をクリア|필터 초기화|Borrar filtros|Effacer les filtres|Filter löschen|Limpar filtros
匹配|Matches|該当件数|검색 결과|Coincidencias|Résultats|Treffer|Resultados
份资料|sources|件の資料|개 출처|fuentes|sources|Quellen|fontes
条|entries|件|건|entradas|fiches|Einträge|registros
已显示|Showing|表示中|표시 중|En pantalla|Affichage|Angezeigt|Exibindo
加载更多|Load more|もっと見る|더 보기|Ver más|Voir plus|Mehr laden|Ver mais
还没有收藏|No saved forecasts|お気に入りはありません|저장한 예측 없음|Sin favoritos|Aucun favori|Merkliste leer|Nenhum favorito
没有符合条件的预言|No matches|該当する予測がありません|검색 결과 없음|Sin coincidencias|Aucun résultat|Keine Treffer|Nenhum resultado
使用预言卡片右上角的书签保存感兴趣的预言。|Use the bookmark in the top right of a card to save it.|カード右上のしおりで保存できます。|카드 오른쪽 위의 북마크로 저장하세요.|Usa el marcador de la esquina superior derecha de la tarjeta.|Utilisez le signet en haut à droite de la fiche.|Über das Lesezeichen oben rechts speichern Sie eine Prognose.|Use o marcador no canto superior direito do cartão.
可以减少筛选条件，或使用更短的关键词。|Try fewer filters or shorter keywords.|条件を減らすか、短い語句をお試しください。|필터를 줄이거나 짧은 검색어를 입력하세요.|Usa menos filtros o términos más cortos.|Réduisez les filtres ou raccourcissez la recherche.|Versuchen Sie weniger Filter oder kürzere Begriffe.|Tente menos filtros ou termos mais curtos.
浏览预言库|Browse forecasts|予測を見る|예측 보기|Ver predicciones|Voir les prévisions|Prognosen ansehen|Ver previsões
已加入我的收藏|Saved|保存しました|저장됨|Guardada|Ajoutée aux favoris|Gespeichert|Salva
已取消收藏|Removed from saved|削除しました|저장 취소됨|Eliminada|Retirée des favoris|Entfernt|Removida
收藏预言|Save forecast|保存|저장|Guardar|Ajouter aux favoris|Speichern|Salvar
取消收藏|Remove bookmark|保存を解除|저장 취소|Quitar marcador|Retirer des favoris|Entfernen|Remover
奇点档案 · 中文摘要不代表原作者逐字表述|AI Horizon · Titles and summaries are editorial paraphrases.|AI ホライズン · 見出しと要約は編集部によるものです。|AI 호라이즌 · 제목과 요약은 편집진이 재구성했습니다.|AI Horizon · Los títulos y resúmenes son paráfrasis editoriales.|AI Horizon · Titres et résumés rédigés par la rédaction.|AI Horizon · Titel und Kurzfassungen sind redaktionell formuliert.|AI Horizon · Títulos e resumos são paráfrases editoriais.
GitHub 开源项目|Code on GitHub|GitHub で見る|GitHub 소스|Código en GitHub|Code sur GitHub|Code auf GitHub|Código no GitHub
回到顶部|Back to top|先頭へ|맨 위로|Volver arriba|Haut de page|Nach oben|Voltar ao topo
下载离线版|Download offline copy|オフライン版|오프라인 버전|Descargar copia|Version hors ligne|Offlineversion|Versão offline
查找人物|Find a person|人物検索|인물 검색|Buscar persona|Rechercher un profil|Person suchen|Buscar pessoa
输入姓名、别名或机构|Name, alias or organization|氏名・別名・組織|이름, 별명 또는 기관|Nombre, alias u organización|Nom, alias ou organisme|Name, Alias oder Organisation|Nome, apelido ou organização
身份类别|Role|分類|분류|Perfil|Catégorie|Gruppe|Categoria
全部身份|All roles|すべての分類|전체 분류|Todos los perfiles|Tous les profils|Alle Gruppen|Todas as categorias
大模型与 AI|AI & foundation models|大規模モデル・AI|대규모 모델 및 AI|IA y modelos fundacionales|IA et modèles de fondation|KI und Basismodelle|IA e modelos de base
科技企业领袖|Tech executives|テック企業経営者|기술 기업 경영진|Líderes tecnológicos|Dirigeants tech|Technologieleitung|Líderes de tecnologia
机构与联合研究|Institutions & joint studies|組織・共同研究|기관 및 공동 연구|Instituciones y estudios conjuntos|Organismes et études conjointes|Institute und Teams|Instituições e estudos conjuntos
只看有成绩的人物|Only people with a score|成績のある人のみ|점수가 있는 인물만|Solo con resultados|Profils évalués uniquement|Nur mit Wertung|Apenas com resultados
成功率|Hit rate|的中率|적중률|Tasa de acierto|Taux de réussite|Trefferquote|Taxa de acerto
命中|hits|的中|적중|aciertos|réussites|Treffer|acertos
条命中|hits|件的中|건 적중|aciertos|réussites|Treffer|acertos
条未命中|misses|件不的中|건 실패|fallos|échecs|Fehlschläge|erros
条不计分|unscored|件対象外|건 제외|sin puntuar|hors calcul|ohne Wertung|sem pontuação
小样本|Small sample|少数例|적은 표본|Muestra pequeña|Petit échantillon|Kleine Stichprobe|Amostra pequena
联合资料|Joint work|共同資料|공동 자료|Trabajo conjunto|Travail collectif|Teamarbeit|Trabalho conjunto
不计个人成绩|No individual score|個人評価の対象外|개인 점수 제외|Sin nota individual|Hors score individuel|Keine Einzelwertung|Sem nota individual
尚无可判定样本|No scored forecasts yet|判定例なし|평가 표본 없음|Sin casos evaluables|Aucun cas évalué|Noch keine Wertung|Sem casos avaliados
查看全部|View all|すべて表示|전체 보기|Ver todo|Tout voir|Alle anzeigen|Ver tudo
全部人物档案|All profiles|人物一覧へ|전체 인물|Todos los perfiles|Tous les profils|Alle Profile|Todos os perfis
计分说明|Scoring rules|採点方法|평가 기준|Criterios|Calcul du score|Bewertung|Critérios
没有匹配的人物，请调整姓名或身份筛选。|No matches. Try a different name or role.|該当なし。名前か分類を変更してください。|이름이나 분류를 바꿔 보세요.|Prueba con otro nombre o perfil.|Essayez un autre nom ou profil.|Versuchen Sie einen anderen Namen oder eine andere Gruppe.|Tente outro nome ou categoria.
查看某位人物的全部收录发言。成功率 = 已实现 ÷（已实现 ＋ 到期未实现），按本站可判定的个人预测计算。|Select a name to see all archived statements. Hit rate = hits ÷ (hits + missed deadlines).|氏名を選ぶと全記録が開きます。的中率 ＝ 実現数 ÷（実現数 ＋ 期限内に未実現の数）。|이름을 누르면 모든 기록이 표시됩니다. 적중률 = 실현 건수 ÷ (실현 + 기한 내 미실현 건수).|Elige un nombre para ver sus declaraciones. Tasa de acierto = aciertos ÷ (aciertos + fallos al vencer el plazo).|Sélectionnez un nom pour tout consulter. Taux de réussite = réussites ÷ (réussites + échecs à échéance).|Ein Name öffnet alle erfassten Aussagen. Trefferquote = Treffer ÷ (Treffer + verpasste Fristen).|Escolha um nome para ver as declarações. Taxa de acerto = acertos ÷ (acertos + erros no prazo).
部分实现、证据不足、概率预测、情景与机构资料不计分。少于 5 条计分样本时标注小样本。投票不影响核验结论。|Partial and inconclusive results, probabilities, scenarios and institutional statements are excluded. Fewer than 5 scored forecasts is a small sample. Votes have no effect.|一部実現、証拠不足、確率、シナリオ、組織資料は除外。5 件未満は少数例です。投票は判定に影響しません。|부분 실현, 근거 부족, 확률, 시나리오, 기관 자료는 제외합니다. 5건 미만은 적은 표본이며 투표는 반영하지 않습니다.|Se excluyen los resultados parciales o inciertos, las probabilidades, los escenarios y las instituciones. Menos de 5 casos es una muestra pequeña. Los votos no influyen.|Sont exclus les résultats partiels ou incertains, les probabilités, les scénarios et les institutions. Moins de 5 cas forment un petit échantillon. Les votes sont sans effet.|Teiltreffer, unklare Fälle, Wahrscheinlichkeiten, Szenarien und Institutionen zählen nicht. Unter 5 Fällen ist die Stichprobe klein. Stimmen bleiben unberücksichtigt.|Excluem-se resultados parciais ou incertos, probabilidades, cenários e instituições. Menos de 5 casos é uma amostra pequena. Votos não interferem.
全部复盘|All results|すべての検証|전체 결과|Todos los resultados|Tous les résultats|Alle Ergebnisse|Todos os resultados
证据更新至|Evidence as of|証拠更新日|근거 갱신일|Evidencia hasta|Données au|Belegstand|Evidências até
到期状态按北京时间计算，点击卡片查看核验依据和原文。|Deadlines use Beijing time. Open a card for evidence and sources.|期限は北京時間です。カードから根拠と原典を確認できます。|기한은 베이징 기준입니다. 카드를 눌러 근거와 원문을 확인하세요.|Plazos en hora de Pekín. Abre una tarjeta para ver las pruebas y fuentes.|Échéances à l’heure de Pékin. Ouvrez une fiche pour voir les preuves et sources.|Fristen nach Pekinger Zeit. Die Karten enthalten Belege und Quellen.|Prazos no horário de Pequim. Abra o cartão para ver evidências e fontes.
按预测窗口末年或发布年排列。选择某个预测年份时，同时显示该年覆盖的跨年预言。|Group by the last target year or publication year. A year filter includes all forecasts spanning that year.|期間の最終年または公開年で分類。選んだ年を含む複数年の予測も表示します。|예측 종료 연도나 발표 연도로 묶습니다. 선택한 해에 걸친 예측도 포함됩니다.|Agrupa por año límite o de publicación. Se incluyen los períodos que abarcan el año seleccionado.|Classement par fin de période ou année de publication. Le filtre inclut les périodes couvrant l’année choisie.|Gruppierung nach letztem Zieljahr oder Veröffentlichung. Der Jahresfilter erfasst auch übergreifende Zeiträume.|Agrupe pelo último ano previsto ou pela publicação. O filtro inclui períodos que abrangem o ano escolhido.
按原始文献和帖子归集预言。相同作者的多次发言独立保留。|Grouped by original document or post. Each statement is kept separately.|原典や投稿ごとに分類。同じ人の発言も個別に記録します。|원문과 게시물별로 묶으며 같은 사람의 발언도 따로 기록합니다.|Se agrupan por documento o publicación. Cada declaración se conserva por separado.|Classement par document ou publication d’origine. Chaque intervention est conservée séparément.|Nach Originaldokument oder Beitrag gruppiert. Jede Aussage bleibt einzeln erhalten.|Agrupadas por documento ou publicação. Cada declaração é preservada separadamente.
收藏保存在当前浏览器。可在更多筛选中导出当前结果。|Saved in this browser. Export the current results under More filters.|このブラウザーに保存。詳細条件から結果を出力できます。|이 브라우저에 저장됩니다. 추가 필터에서 결과를 내려받을 수 있습니다.|Se guardan en este navegador. Exporta los resultados desde Más filtros.|Favoris locaux à ce navigateur. Exportez les résultats via Plus de filtres.|Lokal im Browser gespeichert. Export unter „Weitere Filter“.|Salvos neste navegador. Exporte os resultados em Mais filtros.
发布|published|公開|발표|publicación|publication|veröffentlicht|publicação
开源项目|Source code|ソースコード|소스 코드|Código abierto|Code source|Quellcode|Código aberto
每天北京时间 08:17 计划更新。近 90 天的原文中，含预测措辞的文章优先列出。线索经人工核验后才计入预言库。|Scheduled daily at 08:17 Beijing time. Articles from the last 90 days with forecast language appear first. Editors check leads before archiving them.|毎日北京時間 08:17 に更新予定。過去 90 日のうち予測を含む記事を優先し、編集者が確認後に収録します。|매일 베이징 시간 08:17에 갱신 예정입니다. 최근 90일간 예측 표현이 있는 글을 우선 표시하고 검토 후 등록합니다.|Actualización diaria prevista a las 08:17 de Pekín. Se priorizan artículos con predicciones de los últimos 90 días. Se revisan antes de archivarlos.|Mise à jour prévue à 08:17, heure de Pékin. Priorité aux articles des 90 derniers jours évoquant des prévisions. Vérification humaine avant archivage.|Täglich um 08:17 Uhr Pekinger Zeit geplant. Texte mit Prognosen aus den letzten 90 Tagen stehen oben. Die Redaktion prüft sie vor Aufnahme.|Atualização prevista às 08:17 de Pequim. Artigos com previsões dos últimos 90 dias têm prioridade. Há revisão humana antes do arquivamento.
最近采集|Last check|最終取得|최근 수집|Última consulta|Dernière collecte|Letzter Abruf|Última coleta
（北京时间）| (UTC+8)|（北京時間）| (베이징)| (UTC+8)| (UTC+8)| (UTC+8)| (UTC+8)
个公开源可用|sources available|件の出典に接続|개 출처 사용 가능|fuentes disponibles|sources disponibles|Quellen verfügbar|fontes disponíveis
本地快照 · 联网采集后展示最近更新|Offline snapshot. Updates appear after collection.|ローカル版。取得後に更新を表示します。|오프라인 기록입니다. 수집 후 갱신됩니다.|Copia local. Se actualizará tras la recopilación.|Copie locale. Actualisation après collecte.|Lokale Kopie. Aktualisierung nach Abruf.|Cópia local. Atualização após a coleta.
此次没有成功获取数据。|No data received.|取得できませんでした。|수집 실패.|No se recibieron datos.|Aucune donnée reçue.|Kein Abruf möglich.|Nenhum dado recebido.
上次成功采集于|Last success|前回の取得|마지막 성공|Última consulta correcta|Dernier succès|Zuletzt erfolgreich|Último sucesso
全部来源|All sources|全出典|전체 출처|Todas las fuentes|Toutes les sources|Alle Quellen|Todas as fontes
暂不可用|Unavailable|一時停止中|사용 불가|No disponible|Indisponible|Nicht verfügbar|Indisponível
预测线索|Possible forecast|予測の候補|예측 후보|Posible predicción|Prévision possible|Mögliche Prognose|Possível previsão
暂无近期原文|No recent articles|最近の記事なし|최근 글 없음|Sin artículos recientes|Aucun article récent|Keine aktuellen Artikel|Nenhum artigo recente
可先查看经过核验的预测和来源。|Browse the verified records in the archive.|確認済みの記録をご覧ください。|검토된 기록을 확인하세요.|Consulta los registros verificados.|Consultez les fiches vérifiées.|Sehen Sie sich die geprüften Einträge an.|Consulte os registros verificados.
关闭|Close|閉じる|닫기|Cerrar|Fermer|Schließen|Fechar
资料发布|Published|公開日|공개일|Publicación|Publication|Veröffentlicht|Publicação
发言于|Spoken on|発言日|발언일|Declarado el|Déclaration du|Geäußert am|Declaração em
查看原文|Read original|原文を読む|원문 읽기|Leer original|Lire l’original|Original lesen|Ler original
核对旁证|Check corroboration|傍証を確認|간접 근거 보기|Ver prueba indirecta|Voir l’indice indirect|Indiz prüfen|Ver evidência indireta
补充出处|Additional source|追加の出典|추가 출처|Fuente adicional|Source complémentaire|Weitere Quelle|Fonte adicional
核验依据|Evidence & criteria|検証の根拠|검증 근거|Pruebas y criterios|Preuves et critères|Belege und Kriterien|Evidências e critérios
阶段观察|Interim finding|中間所見|중간 결과|Resultado provisional|Résultat provisoire|Zwischenstand|Resultado preliminar
计入个人成功率|Counts toward the hit rate|的中率に算入|적중률에 포함|Cuenta para la tasa de acierto|Inclus dans le taux de réussite|Zählt zur Trefferquote|Conta para a taxa de acerto
本条暂不计入个人成功率|Excluded from the hit rate for now|現在は的中率の対象外|현재 적중률에서 제외|Por ahora no se puntúa|Hors calcul pour le moment|Derzeit ohne Wertung|Por enquanto fora do cálculo
关联预言|Related forecasts|関連する予測|관련 예측|Predicciones relacionadas|Prévisions associées|Verwandte Prognosen|Previsões relacionadas
复制预言与出处|Copy forecast and source|予測と出典をコピー|예측과 출처 복사|Copiar predicción y fuente|Copier la prévision et la source|Prognose und Quelle kopieren|Copiar previsão e fonte
可手动复制的文本|Text to copy|コピー用テキスト|복사할 텍스트|Texto para copiar|Texte à copier|Text zum Kopieren|Texto para copiar
已复制|Copied|コピーしました|복사됨|Copiado|Copié|Kopiert|Copiado
已选中文本，请手动复制|Text selected. Copy manually.|選択済み。手動でコピーしてください。|선택된 텍스트를 복사하세요.|Texto seleccionado. Cópialo.|Texte sélectionné. Copiez-le.|Markierten Text kopieren.|Copie o texto selecionado.
当前筛选没有可导出的内容|No results to export|出力できる結果なし|내보낼 결과 없음|Sin resultados para exportar|Aucun résultat à exporter|Keine Daten zum Export|Nenhum resultado para exportar
编辑说明（简体中文）|Editorial notes in Chinese|編集メモ（中国語）|편집 메모(중국어)|Notas en chino|Notes en chinois|Anmerkungen auf Chinesisch|Notas em chinês
核验证据|View evidence|証拠を見る|근거 보기|Ver pruebas|Voir les preuves|Beleg ansehen|Ver evidências
补充证据|Further evidence|追加の証拠|추가 근거|Más pruebas|Autres preuves|Weitere Belege|Mais evidências
到期提醒|Deadline reminder|期限の通知|기한 알림|Aviso de plazo|Rappel d’échéance|Terminerinnerung|Lembrete de prazo
原文没有给出明确期限，暂不安排提醒。|No deadline was given, so there is no reminder date.|期限の指定がなく通知日は未定です。|기한이 없어 알림 날짜가 없습니다.|No hay plazo para programar un aviso.|Pas de date pour programmer un rappel.|Ohne Frist ist kein Termin möglich.|Sem prazo definido para o lembrete.
北京时间|Beijing time|北京時間|베이징 시간|Hora de Pekín|Heure de Pékin|Pekinger Zeit|Horário de Pequim
起提醒。| onward. |以降に通知。|부터 알림. | en adelante. | et après. | oder später. | em diante. 
日期按发言日或发布日期推算。|Based on the statement or publication date.|発言日か公開日を基準に計算。|발언일 또는 발표일 기준.|Según la fecha de declaración o publicación.|Selon la date de déclaration ou de publication.|Ab Aussage- oder Publikationsdatum berechnet.|Com base na data da fala ou publicação.
按观察窗口末年结束后的次日提醒。|Reminder on the day after the final target year.|最終年の翌日に通知。|대상 연도 종료 다음 날 알림.|Aviso al día siguiente del último año del plazo.|Rappel le lendemain de la fin de la dernière année visée.|Erinnerung am Tag nach Ablauf des letzten Zieljahres.|Lembrete no dia após o fim do último ano previsto.
接收提醒的邮箱|Email for reminders|通知用メール|알림 이메일|Correo para avisos|E-mail de rappel|E-Mail für Erinnerungen|E-mail para lembretes
我同意仅为本条预言保存邮箱、关联本浏览器的选择并发送确认及到期邮件，可随时退订。|I agree to store my email and link my browser vote for this forecast only, for confirmation and reminder emails. I can unsubscribe anytime.|この予測に限りメールを保存し、ブラウザーの投票と関連付けて確認と通知を送ることに同意します。いつでも解除できます。|이 예측에만 이메일을 보관하고 브라우저 투표와 연결해 확인 및 알림 메일을 보내는 데 동의합니다. 언제든 해지할 수 있습니다.|Acepto guardar mi correo y asociarlo a mi voto solo para esta predicción, para confirmar y enviar avisos. Puedo darme de baja cuando quiera.|J’accepte la conservation de mon e-mail lié à mon vote pour cette seule prévision afin de recevoir confirmation et rappels. Désinscription à tout moment.|Für diese Prognose darf meine E-Mail mit meiner Stimme verknüpft und für Bestätigung und Erinnerung gespeichert werden. Abmeldung jederzeit möglich.|Concordo em guardar meu e-mail e associá-lo ao meu voto apenas nesta previsão para confirmação e lembretes. Posso cancelar quando quiser.
发送确认邮件|Send confirmation|確認メールを送信|확인 메일 보내기|Enviar confirmación|Envoyer la confirmation|Bestätigung senden|Enviar confirmação
请在 24 小时内确认，未确认的邮箱届时清除。到期尚无定论时，最多再等一年并在明确后补发一次。发出最终结果 30 天后清除邮箱。|Confirm within 24 hours or the address is deleted. If unresolved, one follow-up may be sent within a year. The address is deleted 30 days after the final result. Emails are in Chinese.|24 時間以内に未確認のメールは削除。未決なら 1 年以内に 1 回追送し、最終結果送信 30 日後に削除。メールは中国語です。|24시간 내 미확인 주소는 삭제됩니다. 미결 시 1년 내 1회 추가 발송하며 최종 결과 발송 30일 뒤 삭제합니다. 메일은 중국어입니다.|Confirma en 24 h o se borrará el correo. Si queda pendiente, puede llegar un aviso más en un año. Se borra 30 días después del resultado final. Correos en chino.|Confirmez sous 24 h ou l’adresse sera effacée. Si nécessaire, un suivi est possible dans l’année. Adresse effacée 30 jours après le résultat final. E-mails en chinois.|Ohne Bestätigung binnen 24 Std. wird die Adresse gelöscht. Bei offenem Ergebnis ist eine weitere Nachricht binnen eines Jahres möglich. Löschung 30 Tage nach dem Endergebnis. E-Mails auf Chinesisch.|Confirme em 24 h ou o endereço será apagado. Se pendente, pode haver mais um aviso em um ano. Exclusão 30 dias após o resultado final. E-mails em chinês.
正在检查通知服务。|Checking notifications. |通知を確認中。|알림 확인 중. |Comprobando avisos. |Vérification des rappels. |Benachrichtigungen werden geprüft. |Verificando avisos. 
当前服务器未配置邮件。|Email is unavailable. |メール未設定。|메일 미설정. |Correo no disponible. |E-mail indisponible. |E-Mail nicht eingerichtet. |E-mail indisponível. 
静态版不收集邮箱。|This static edition does not collect email addresses. |静的版はメールアドレスを収集しません。|정적 버전은 이메일을 수집하지 않습니다. |La versión estática no recopila correos. |Cette version statique ne collecte aucune adresse. |Die statische Version erfasst keine E-Mail-Adressen. |A versão estática não coleta e-mails. 
可下载日历文件，导入后由日历应用提醒。|Download and import the file into your calendar for a reminder.|ファイルをカレンダーに読み込むと通知を受け取れます。|파일을 캘린더에 가져와 알림을 받으세요.|Importa el archivo en tu calendario para recibir el aviso.|Importez le fichier dans votre agenda pour le rappel.|Datei herunterladen und in den Kalender importieren.|Importe o arquivo no calendário para receber o lembrete.
下载日历提醒|Download calendar reminder|カレンダーに追加|캘린더 알림 다운로드|Descargar recordatorio|Télécharger le rappel|Kalendereintrag laden|Baixar lembrete
查看到期邮件示例|Preview reminder email|通知メールの例|알림 메일 예시|Ver correo de ejemplo|Aperçu de l’e-mail|E-Mail-Vorschau|Prévia do e-mail
示例预览 · 不会发送邮件|Preview only. No email is sent.|プレビューのみ。送信されません。|예시이며 발송되지 않습니다.|Vista previa sin envío.|Aperçu sans envoi.|Vorschau ohne Versand.|Prévia sem envio.
你到期前的选择|Your choice before the deadline|期限前の選択|기한 전 선택|Tu voto antes del plazo|Votre choix avant échéance|Ihre Wahl vor Fristende|Seu voto antes do prazo
编辑核验|Editorial review|編集部の検証|편집진 검증|Revisión editorial|Vérification éditoriale|Redaktionelle Prüfung|Revisão editorial
点击邮件中的预言链接，查看最新证据，并选择“实现了”“部分实现”“未实现”或“不确定”。|Follow the email link to check the evidence and vote on the outcome.|リンクから根拠を確認して結果に投票できます。|메일 링크에서 근거를 확인하고 결과에 투표하세요.|Abre el enlace para revisar las pruebas y votar.|Suivez le lien pour consulter les preuves et voter.|Über den Link Belege prüfen und abstimmen.|Abra o link para verificar as evidências e votar.
此处用当前选择举例。实际邮件包含原文、核验进展与退订链接。|This example uses your current vote. The Chinese email includes the source, status and unsubscribe link.|現在の投票を表示。中国語のメールには原典、進捗、解除リンクが含まれます。|현재 투표 예시입니다. 중국어 메일에는 원문, 상태, 해지 링크가 있습니다.|Ejemplo con tu voto actual. El correo en chino incluye fuente, estado y enlace de baja.|Exemple avec votre vote actuel. L’e-mail en chinois inclut la source, le statut et un lien de désinscription.|Beispiel mit Ihrer aktuellen Stimme. Die chinesische E-Mail enthält Quelle, Stand und Abmeldelink.|Exemplo com seu voto atual. O e-mail em chinês inclui fonte, estado e link para cancelar.
你相信这条预言吗？|Do you believe this forecast?|この予測を信じますか？|이 예측을 믿으세요?|¿Crees en esta predicción?|Croyez-vous à cette prévision ?|Glauben Sie dieser Prognose?|Você acredita nesta previsão?
你认为它实现了吗？|Did it come true?|実現したと思いますか？|실현되었다고 보세요?|¿Se cumplió?|S’est-elle réalisée ?|Ist sie eingetroffen?|Ela se concretizou?
当前投票只保存在本浏览器。|Votes are saved only in this browser.|投票はこのブラウザーのみに保存。|이 브라우저에만 저장됩니다.|Voto guardado solo en este navegador.|Vote enregistré dans ce navigateur uniquement.|Stimme nur in diesem Browser gespeichert.|Voto salvo apenas neste navegador.
每个浏览器可投一票，再次选择可改票。票数包含截止后投票。|One editable vote per browser. Totals include late votes.|ブラウザーごとに 1 票、変更可。期限後の票も含みます。|브라우저당 한 표, 변경 가능. 기한 후 투표도 포함합니다.|Un voto editable por navegador. Se incluyen votos tardíos.|Un vote modifiable par navigateur, votes tardifs inclus.|Eine änderbare Stimme pro Browser, auch nach Ablauf.|Um voto editável por navegador, incluindo votos após o prazo.
投票不计入人物成绩。可在“更多筛选”中查看自己的投票。|Votes do not affect scores. Find yours under More filters.|投票は採点対象外。詳細条件から確認できます。|투표는 점수와 무관합니다. 추가 필터에서 확인하세요.|Los votos no alteran la puntuación. Consúltalos en Más filtros.|Les votes sont sans effet sur le score. Retrouvez-les dans Plus de filtres.|Stimmen ändern keine Wertung. Sie finden sie unter „Weitere Filter“.|Votos não alteram a pontuação. Veja em Mais filtros.
已记录你的选择|Vote saved|投票しました|투표 완료|Voto registrado|Vote enregistré|Stimme gespeichert|Voto registrado
已记录在此浏览器|Saved in this browser|ブラウザーに保存しました|이 브라우저에 저장됨|Guardado en este navegador|Enregistré dans ce navigateur|Im Browser gespeichert|Salvo neste navegador
浏览器禁止存储，选择仅在本页有效|Storage disabled. This page only.|保存不可。このページのみ有効です。|저장 차단. 현재 페이지만 유효.|Sin almacenamiento. Solo esta página.|Stockage bloqué. Cette page uniquement.|Speicher gesperrt. Nur diese Seite.|Armazenamento bloqueado. Só nesta página.
未能提交投票，请稍后重试。|Vote failed. Try again later.|投票できません。後で再試行してください。|투표 실패. 나중에 다시 시도하세요.|Error al votar. Inténtalo después.|Échec du vote. Réessayez plus tard.|Abstimmung fehlgeschlagen. Später erneut versuchen.|Falha ao votar. Tente mais tarde.
确认订阅到期提醒|Confirm reminder|通知を確定|알림 확인|Confirmar aviso|Confirmer le rappel|Erinnerung bestätigen|Confirmar lembrete
取消本条预言的订阅|Unsubscribe from this forecast|この予測の通知を解除|이 예측 구독 취소|Cancelar este aviso|Annuler ce rappel|Diese Erinnerung abbestellen|Cancelar este lembrete
确认后，我们将在预测到期时发送原始发言、你到期前的选择和核验进展。|Confirm to receive the source, your vote and the review status when due.|期限に原典、投票、検証状況を送信します。|확인하면 기한에 원문과 투표, 검증 상태를 보냅니다.|Confirma para recibir fuente, voto y estado al vencer el plazo.|Confirmez pour recevoir la source, le vote et le statut à échéance.|Nach Bestätigung erhalten Sie zum Termin Quelle, Stimme und Prüfstand.|Confirme para receber fonte, voto e estado no prazo.
确认后删除该条订阅中的邮箱，不再发送本条提醒。|Confirm to delete the address for this forecast and stop reminders.|確定でこの宛先を削除し通知を停止します。|확인하면 이 주소를 삭제하고 알림을 중단합니다.|Confirma para borrar la dirección y detener este aviso.|Confirmez pour effacer l’adresse et arrêter ce rappel.|Bestätigen löscht die Adresse für diese Erinnerung und beendet das Abo.|Confirme para apagar o endereço e parar este aviso.
查看预言|View forecast|予測を見る|예측 보기|Ver predicción|Voir la prévision|Prognose ansehen|Ver previsão
已退订，并删除这条订阅中的邮箱。|Subscription and email deleted.|解除し宛先を削除しました。|구독과 주소 삭제 완료.|Suscripción y correo eliminados.|Abonnement et adresse supprimés.|Abo und Adresse gelöscht.|Assinatura e endereço removidos.
邮箱已确认。我们将在约定时间发送核验提醒。|Email confirmed. Reminder scheduled.|メール確認済み。通知を設定しました。|이메일 확인 및 예약 완료.|Correo confirmado. Aviso programado.|E-mail confirmé. Rappel prévu.|E-Mail bestätigt. Erinnerung geplant.|E-mail confirmado. Lembrete agendado.
已受理。新订阅请在 24 小时内通过邮件确认。已有订阅不会重复发送。|Confirm new subscriptions by email within 24 hours. Existing subscriptions are not duplicated.|新規登録は 24 時間内にメールで確認してください。重複送信はありません。|신규 구독은 24시간 내 메일로 확인하세요. 중복 발송은 없습니다.|Confirma por correo en 24 horas. No se duplican suscripciones.|Confirmez par e-mail sous 24 h. Pas de doublons.|Neue Abos binnen 24 Stunden per E-Mail bestätigen. Keine Duplikate.|Confirme em 24 horas por e-mail. Sem duplicações.
链接已失效或已退订。|Link expired or already unsubscribed.|期限切れまたは解除済みです。|만료되었거나 취소되었습니다.|Enlace caducado o baja previa.|Lien expiré ou abonnement annulé.|Link abgelaufen oder Abo beendet.|Link expirado ou assinatura cancelada.
请求失败，请稍后再试。|Request failed. Please try again.|失敗しました。再試行してください。|실패했습니다. 다시 시도하세요.|Error. Inténtalo de nuevo.|Échec. Veuillez réessayer.|Fehler. Bitte erneut versuchen.|Falha. Tente novamente.
请输入有效的邮箱。|Enter a valid email address.|正しいメールを入力してください。|올바른 이메일을 입력하세요.|Introduce un correo válido.|Adresse e-mail invalide.|Gültige E-Mail eingeben.|Informe um e-mail válido.
操作过于频繁，请稍后再试。|Too many requests. Try again later.|しばらくお待ちください。|잠시 후 다시 시도하세요.|Demasiadas solicitudes. Espera.|Trop de requêtes. Réessayez plus tard.|Zu viele Anfragen. Bitte warten.|Muitas solicitações. Aguarde.
收录范围|Coverage|収録範囲|수록 범위|Cobertura|Périmètre|Auswahl|Cobertura
选录 AI 研究人员与科技企业负责人的公开发言。标题为编辑概述，原文以链接为准。|We select public statements by AI researchers and technology leaders. Titles are paraphrases. Check the linked source for the exact wording.|AI 研究者とテック企業責任者の発言を選定。見出しは要約です。原文はリンクをご確認ください。|AI 연구자와 기술 기업 리더의 공개 발언을 선정합니다. 제목은 요약이며 정확한 표현은 원문을 확인하세요.|Seleccionamos declaraciones de investigadores de IA y líderes tecnológicos. Los títulos son resúmenes. Consulta las palabras exactas en la fuente.|Sélection de propos publics de chercheurs en IA et de dirigeants technologiques. Les titres sont reformulés. Consultez les liens pour les propos exacts.|Ausgewählte öffentliche Aussagen von KI-Forschenden und Technologieführungskräften. Die Titel sind sinngemäß. Den Wortlaut finden Sie in der Quelle.|Selecionamos falas públicas de pesquisadores de IA e líderes de tecnologia. Os títulos são resumos. Confira o texto exato na fonte.
核验规则|Review policy|判定基準|검증 원칙|Reglas de revisión|Règles de vérification|Prüfregeln|Regras de revisão
发布时间和预测目标分开显示。到期后需人工核验，未核验不算失败。|Publication and target dates are separate. A deadline triggers review. A missed prediction requires evidence.|公開日と対象期間を区別。期限後に人が検証し、証拠に基づいて判定します。|공개일과 목표 기간을 구분합니다. 기한 후 사람이 근거를 확인해 판정합니다.|Se distinguen publicación y plazo. La fecha inicia una revisión humana. Los fallos requieren pruebas.|La publication et l’échéance sont distinctes. L’échéance déclenche une vérification humaine. Un échec exige des preuves.|Veröffentlichung und Zielzeitraum sind getrennt. Nach Fristablauf prüft die Redaktion die Belege. Eine Fehlprognose erfordert Nachweise.|Publicação e prazo são distintos. Após o prazo, a revisão é humana. Erros exigem evidências.
截止日期|Deadline|期限|기한|Plazo|Échéance|Frist|Prazo
资料与投票|Data and votes|データと投票|자료 및 투표|Datos y votos|Données et votes|Daten und Stimmen|Dados e votos
已选预言和日期沿用原始档案。离线投票与收藏保存在浏览器中。|Dates follow the archive. Offline votes and bookmarks are stored in this browser.|日付は記録に準拠。オフライン投票とお気に入りはブラウザーに保存されます。|날짜는 기록 기준입니다. 오프라인 투표와 즐겨찾기는 브라우저에 저장됩니다.|Las fechas siguen el archivo. Los votos sin conexión y favoritos se guardan en el navegador.|Dates selon les archives. Les votes hors ligne et favoris restent dans le navigateur.|Zeitangaben stammen aus dem Archiv. Offline-Stimmen und Lesezeichen bleiben im Browser.|Datas conforme o arquivo. Votos offline e favoritos ficam no navegador.
未找到对应预言|Forecast not found|予測が見つかりません|예측 없음|Predicción no encontrada|Prévision introuvable|Prognose nicht gefunden|Previsão não encontrada
确认链接已过期，请重新订阅。|Link expired. Subscribe again.|期限切れです。再登録してください。|링크 만료. 다시 구독하세요.|Enlace caducado. Vuelve a suscribirte.|Lien expiré. Réabonnez-vous.|Link abgelaufen. Bitte neu anmelden.|Link expirado. Assine novamente.
编辑摘要|Editorial summary|編集要約|편집 요약|Resumen editorial|Résumé éditorial|Kurzfassung|Resumo editorial
创始人|Founder|創業者|창업자|Fundador|Fondateur|Gründer|Fundador
联合创始人|Co-founder|共同創業者|공동 창업자|Cofundador|Cofondateur|Mitgründer|Cofundador
研究者|Researcher|研究者|연구자|Investigador|Chercheur|Forscher|Pesquisador
联合署名|Co-authors|共著者|공동 저자|Coautores|Coauteurs|Mitautoren|Coautores
研究者调查|Researcher survey|研究者調査|연구자 설문|Encuesta a investigadores|Enquête auprès des chercheurs|Forschungsumfrage|Pesquisa com especialistas
实验室报告|Lab report|研究所報告|연구소 보고서|Informe de laboratorio|Rapport du laboratoire|Laborbericht|Relatório do laboratório
发言时|At the time|発言当時|발언 당시|En esa fecha|À l’époque|Damals|Na época
联合情景报告|Joint scenario study|共同シナリオ報告|공동 시나리오 연구|Estudio conjunto de escenarios|Étude collective de scénarios|Gemeinsame Szenariostudie|Estudo conjunto de cenários
发布于|Published|公開日|발표일|Publicado|Publié|Veröffentlicht|Publicado
复核预言|Review forecast|予測を検証|예측 검증|Revisar predicción|Vérifier la prévision|Prognose prüfen|Revisar previsão
GPT‑5.2 从研究人员给出的特例提出胶子散射振幅的通式，后续模型给出证明，研究者核验了结果。这里确认的是提出新见解，实验设计与核验仍有人类参与。|GPT‑5.2 proposed a general formula for gluon scattering amplitudes. Researchers checked the result.|GPT‑5.2 がグルーオン散乱振幅の一般式を提案し、研究者が検証した。|GPT‑5.2가 글루온 산란 진폭의 일반식을 제안했고 연구자들이 검증했다.|GPT‑5.2 propuso una fórmula general para amplitudes de dispersión de gluones. Los investigadores la verificaron.|GPT‑5.2 a proposé une formule générale pour les amplitudes de diffusion des gluons. Des chercheurs l’ont vérifiée.|GPT‑5.2 schlug eine allgemeine Formel für Gluon-Streuamplituden vor. Forschende prüften sie.|O GPT‑5.2 propôs uma fórmula geral para amplitudes de espalhamento de glúons. Pesquisadores a verificaram.
报告发现美国部分高 AI 暴露岗位的初级就业走弱，但总体失业与薪资数据尚未显示清晰的 AI 效应。现有指标无法证明一半岗位已被替代。|Some entry-level employment weakened in the US. The data do not show that half of these jobs were replaced.|米国で一部の初級職の雇用が減ったが、半数の代替は確認できない。|미국 일부 신입직 고용이 약해졌으나 절반이 대체됐다는 근거는 없다.|Cayó el empleo inicial en algunas áreas de EE. UU. Los datos no demuestran que se sustituyera la mitad.|Certains emplois débutants ont reculé aux États-Unis. Le remplacement de la moitié des postes reste à démontrer.|In den USA gab es teils weniger Einstiegsstellen. Dass die Hälfte ersetzt wurde, ist nicht belegt.|Algumas vagas iniciais recuaram nos EUA. Os dados não demonstram substituição de metade dos postos.
微软披露，客户当年利用 SharePoint 和 Copilot Studio 创建了 300 万个智能体。按创建规模，单一平台体系已经达到数百万。不能从这一数字推导独立产品数或月活规模。|Microsoft reported three million agents created with SharePoint and Copilot Studio. The figure measures agent creation.|Microsoft は SharePoint と Copilot Studio で 300 万のエージェントが作成されたと発表。利用者数とは別の指標。|Microsoft는 SharePoint와 Copilot Studio로 에이전트 300만 개가 생성됐다고 밝혔다. 활성 사용자 수와는 다르다.|Microsoft informó de tres millones de agentes creados con SharePoint y Copilot Studio. La cifra mide creaciones.|Microsoft a annoncé trois millions d’agents créés avec SharePoint et Copilot Studio. Le chiffre mesure les créations.|Microsoft meldete drei Millionen mit SharePoint und Copilot Studio erstellte Agenten. Gezählt wurden erstellte Agenten.|A Microsoft informou três milhões de agentes criados com SharePoint e Copilot Studio. O número mede criações.
2025 年 12 月，GPT-5.2 Thinking 在 ARC-AGI-2 上为 52.9%，前代为 17.6%，仍存在很大差距。在 2024 年已推出的 SWE-bench Verified 上也只有 80%。按“所有”这一表述判为未实现。|In December 2025 GPT‑5.2 Thinking scored 52.9% on ARC-AGI-2 and 80% on SWE-bench Verified. Both had room to improve.|2025 年 12 月の GPT‑5.2 Thinking は ARC-AGI-2 で 52.9%、SWE-bench Verified で 80%。改善の余地が残った。|2025년 12월 GPT‑5.2 Thinking은 ARC-AGI-2 52.9%, SWE-bench Verified 80%로 두 평가 모두 개선 여지가 있었다.|En diciembre de 2025 GPT‑5.2 Thinking logró un 52,9 % en ARC-AGI-2 y un 80 % en SWE-bench Verified. Quedaba margen de mejora.|En décembre 2025, GPT‑5.2 Thinking a atteint 52,9 % sur ARC-AGI-2 et 80 % sur SWE-bench Verified. Une marge subsistait.|Im Dezember 2025 erzielte GPT‑5.2 Thinking 52,9 % bei ARC-AGI-2 und 80 % bei SWE-bench Verified. Beide boten noch Spielraum.|Em dezembro de 2025 o GPT‑5.2 Thinking atingiu 52,9% no ARC-AGI-2 e 80% no SWE-bench Verified. Ainda havia margem de melhora.
ChatGPT agent 可跨工具完成任务，Pulse 随后以移动端预览形式主动开展研究、每天交付更新。两个功能均已面向用户提供。|ChatGPT agent carried out tasks across tools. Pulse delivered proactive daily updates in its mobile preview.|ChatGPT agent は複数のツールで作業し、Pulse はモバイル版プレビューで毎日情報を届けた。|ChatGPT agent가 여러 도구로 작업했고 Pulse 모바일 미리보기가 매일 정보를 먼저 제공했다.|ChatGPT agent ejecutó tareas con varias herramientas. Pulse ofreció novedades diarias en su versión preliminar móvil.|ChatGPT agent a exécuté des tâches via plusieurs outils. Pulse a proposé des mises à jour quotidiennes en avant-première mobile.|ChatGPT agent nutzte mehrere Werkzeuge. Die mobile Vorschau von Pulse lieferte von sich aus tägliche Updates.|O ChatGPT agent usou várias ferramentas. A prévia móvel do Pulse trouxe atualizações diárias por iniciativa própria.
特斯拉披露其 Robotaxi 服务在 2025 年 6 月才于奥斯汀启动。即使按这次有限试运营计，也已晚于 2020 年。|Tesla reported a June 2025 start in Austin, well after the 2020 deadline.|Tesla の発表ではオースティンでの開始は 2025 年 6 月。期限は 2020 年だった。|테슬라가 밝힌 오스틴 서비스 시작일은 기한인 2020년을 넘긴 2025년 6월이다.|Tesla anunció el inicio en Austin en junio de 2025, después del plazo de 2020.|Tesla a annoncé un lancement à Austin en juin 2025, après l’échéance de 2020.|Tesla meldete den Start in Austin im Juni 2025, deutlich nach der Frist von 2020.|A Tesla informou que o serviço começou em Austin em junho de 2025, após o prazo de 2020.
OpenAI 在 2025 年 8 月 7 日正式推出 GPT-5。按对外发布的产品名核对，2024 年内确实没有以该名称发布。|OpenAI released GPT-5 on August 7, 2025. No model with that name launched in 2024.|GPT-5 の公開は 2025 年 8 月 7 日。2024 年に同名の公開はなかった。|GPT-5는 2025년 8월 7일 출시됐다. 2024년에는 이 이름의 모델이 없었다.|OpenAI lanzó GPT-5 el 7 de agosto de 2025. No hubo lanzamiento con ese nombre en 2024.|OpenAI a lancé GPT-5 le 7 août 2025. Aucun modèle de ce nom n’est sorti en 2024.|OpenAI veröffentlichte GPT-5 am 7. August 2025. 2024 erschien kein Modell dieses Namens.|A OpenAI lançou o GPT-5 em 7 de agosto de 2025. Nenhum modelo com esse nome foi lançado em 2024.
谷歌披露其新代码中由 AI 生成、工程师批准的占比从 2025 年秋的 50% 升至 2026 年 4 月的 75%。这只是单一公司的两个时间点，无法据此判断原话所指的整体比例。|Google reported 50% in autumn 2025 and 75% in April 2026. Data from one company cannot establish the industry-wide share.|Google の値は 2025 年秋に 50%、2026 年 4 月に 75%。1 社の値から業界全体の割合は分からない。|구글은 2025년 가을 50%, 2026년 4월 75%를 보고했다. 한 기업의 자료로 업계 비율을 판단할 수 없다.|Google indicó un 50 % en otoño de 2025 y un 75 % en abril de 2026. Una empresa no determina la cifra global.|Google a déclaré 50 % à l’automne 2025 et 75 % en avril 2026. Cela ne suffit pas à évaluer tout le secteur.|Google meldete 50 % im Herbst 2025 und 75 % im April 2026. Ein Unternehmen belegt keinen Branchenwert.|O Google informou 50% no segundo semestre de 2025 e 75% em abril de 2026. Uma empresa não representa o setor.
亚马逊宣布一轮约 1.6 万个岗位的调整，也列举了减少管理层级等原因。没有足够依据把这些变化直接归因于 AI。|Amazon cited multiple reasons for staffing changes. The effect of AI cannot be isolated.|Amazon は人員調整に複数の理由を挙げており、AI だけの影響は特定できない。|아마존이 여러 감원 사유를 들어 AI만의 영향은 확인할 수 없다.|Amazon citó varios motivos para el ajuste. No se puede aislar el efecto de la IA.|Amazon a invoqué plusieurs motifs de restructuration. L’effet propre de l’IA reste incertain.|Amazon nannte mehrere Gründe für die Personaländerungen. Der KI-Effekt lässt sich nicht isolieren.|A Amazon citou vários motivos para os ajustes. Não é possível isolar o efeito da IA.
Codex 已可独立完成部分编程任务，企业报告也记录了员工自述的时间节省。现有材料无法把企业整体产出变化单独归因于智能体。|Codex handled some coding tasks. The impact of agents on total company output remains unclear.|Codex は一部の開発作業を行った。企業全体の成果への影響は不明。|Codex가 일부 코딩을 맡았으나 기업 전체 성과에 미친 영향은 불분명하다.|Codex realizó algunas tareas de programación. El efecto en la producción total sigue sin aclararse.|Codex a assuré certaines tâches de programmation. L’impact sur la production globale reste incertain.|Codex erledigte einige Programmieraufgaben. Der Effekt auf die Gesamtleistung bleibt unklar.|O Codex executou algumas tarefas de programação. O impacto na produção total continua incerto.
论文、推理与职业任务的单项结果不足以衡量“比任何人都聪明”。发言者没有给出可复现的综合尺度，不能判为命中或失败。|No reproducible overall measure was specified. Individual task scores cannot settle this claim.|再現できる総合指標がなく、個別の成績では判定できない。|재현 가능한 종합 지표가 없어 개별 과제 점수로 판정할 수 없다.|Sin una medida global reproducible, los resultados aislados no resuelven la cuestión.|Faute de mesure globale reproductible, les tests isolés ne permettent pas de conclure.|Ein reproduzierbares Gesamtmaß fehlt. Einzelergebnisse reichen zur Prüfung nicht aus.|Sem medida geral reproduzível, resultados isolados não bastam para julgar a previsão.
产品可按自然语言在多个工具间执行连续任务。广泛普及、长期掌握用户偏好及对传统应用的替代程度，仍待观察。|Agents can act across tools. Broad adoption and lasting personalization are still being assessed.|ツールの横断操作は可能。普及や長期的な個人対応は検証中。|여러 도구의 연동은 가능하나 대중화와 장기 개인화는 검토 중이다.|Los agentes ya usan varias herramientas. Se sigue evaluando la adopción y personalización duradera.|Les agents utilisent plusieurs outils. La diffusion et la personnalisation durable restent à évaluer.|Agenten arbeiten mit mehreren Werkzeugen. Verbreitung und langfristige Anpassung bleiben offen.|Agentes usam várias ferramentas. A adoção ampla e a personalização duradoura seguem em análise.
Cursor 的智能体从头编写了浏览器原型，已能加载部分真实网页。访谈演示时 JavaScript 引擎仍不能工作，暂不认定已完成完整浏览器。|Cursor agents built a prototype that loaded some sites. Its JavaScript engine was still inoperative in the demonstration.|Cursor が作った試作機は一部のサイトを表示できたが、実演時の JavaScript エンジンは未稼働。|Cursor 에이전트가 일부 사이트를 여는 시제품을 만들었지만 시연 당시 JavaScript 엔진은 작동하지 않았다.|El prototipo de Cursor cargaba algunos sitios. El motor JavaScript aún no funcionaba en la demostración.|Le prototype de Cursor affichait certains sites. Le moteur JavaScript ne fonctionnait pas encore lors de la démonstration.|Der Cursor-Prototyp lud einige Websites. Bei der Vorführung lief die JavaScript-Engine noch nicht.|O protótipo do Cursor carregou alguns sites. O mecanismo JavaScript ainda não funcionava na demonstração.`);
 // Match the reviewed wording exactly. Revised forecasts need new translations.
 const titleMap=rows(`AI 系统能在科学研究中提出新见解|AI systems will generate new scientific insights|AI が科学研究で新たな知見を生む|AI가 과학 연구에서 새로운 통찰을 제시한다|La IA aportará nuevos hallazgos científicos|L’IA apportera de nouvelles connaissances scientifiques|KI liefert neue wissenschaftliche Erkenntnisse|A IA trará novas descobertas científicas
AI 或将取代一半的初级白领岗位|AI could replace half of entry-level white-collar jobs in one to five years|AI が 1〜5 年で初級ホワイトカラー職の半数を代替する可能性|AI가 1~5년 내 신입 사무직 절반을 대체할 수 있다|La IA podría sustituir la mitad de los empleos de oficina de nivel inicial en uno a cinco años|L’IA pourrait remplacer la moitié des postes de bureau débutants en un à cinq ans|KI könnte in ein bis fünf Jahren die Hälfte der Bürostellen für Berufseinsteiger ersetzen|A IA pode substituir metade das vagas de escritório de nível inicial em um a cinco anos
通用人工智能可能在五至十年内到来|AGI could arrive within five to ten years|汎用人工知能は 5〜10 年以内に登場する可能性|5~10년 내에 범용 인공지능이 등장할 수 있다|La IA general podría llegar en cinco a diez años|L’IA générale pourrait voir le jour dans cinq à dix ans|Allgemeine KI könnte in fünf bis zehn Jahren kommen|A IA geral pode surgir em cinco a dez anos
各行业创建的智能体数量将达数百万|Organizations across industries will build millions of AI agents|各業界で数百万の AI エージェントが作られる|여러 산업에서 수백만 개의 AI 에이전트를 만든다|Se crearán millones de agentes de IA en distintos sectores|Les entreprises créeront des millions d’agents IA tous secteurs confondus|Branchenübergreifend entstehen Millionen von KI-Agenten|Vários setores criarão milhões de agentes de IA
2025 年所有基准测试都会趋于饱和|All benchmarks will approach saturation in 2025|2025 年にすべてのベンチマークが飽和に近づく|2025년에 모든 벤치마크가 포화에 가까워진다|Todas las pruebas de referencia se acercarán a la saturación en 2025|Tous les tests de référence approcheront de la saturation en 2025|2025 nähern sich alle Benchmarks der Sättigung|Todos os testes de referência se aproximarão da saturação em 2025
失控的超级智能接管世界，人类走向灭绝|In the race scenario, runaway superintelligence takes over and humanity goes extinct|競争シナリオでは超知能が制御を離れ、世界を支配し人類は絶滅する|경쟁 시나리오에서 통제 불능의 초지능이 세계를 장악하고 인류가 멸종한다|En el escenario de carrera, una superinteligencia descontrolada toma el poder y la humanidad se extingue|Dans le scénario de course, une superintelligence incontrôlée prend le pouvoir et l’humanité s’éteint|Im Wettlaufszenario übernimmt eine unkontrollierte Superintelligenz die Macht und die Menschheit stirbt aus|No cenário de corrida, uma superinteligência fora de controle assume o poder e a humanidade se extingue
主动执行任务、主动联系用户会成为 ChatGPT 的重点|ChatGPT will focus on acting proactively and reaching out to users|ChatGPT は自発的な作業とユーザーへの働きかけに注力する|ChatGPT가 선제적으로 작업하고 사용자에게 먼저 연락하는 데 집중한다|ChatGPT se centrará en anticipar tareas y contactar a los usuarios|ChatGPT privilégiera l’exécution proactive de tâches et la prise de contact|ChatGPT soll eigenständig Aufgaben angehen und Nutzer kontaktieren|O ChatGPT priorizará agir por iniciativa própria e contatar usuários
特斯拉将在美国部分地区推出无人驾驶出租车服务|Tesla will launch a driverless taxi service in parts of the US in 2020|テスラが 2020 年に米国の一部で無人タクシーを開始|테슬라가 2020년 미국 일부 지역에서 무인 택시를 출시한다|Tesla lanzará taxis sin conductor en zonas de EE. UU. en 2020|Tesla lancera des taxis sans conducteur dans certaines régions américaines en 2020|Tesla startet 2020 fahrerlose Taxis in Teilen der USA|A Tesla lançará táxis sem motorista em regiões dos EUA em 2020
OpenAI 当年不会发布名为 GPT-5 的模型|OpenAI will not release a model named GPT-5 in 2024|OpenAI は 2024 年に GPT-5 という名称のモデルを公開しない|OpenAI는 2024년에 GPT-5라는 이름의 모델을 출시하지 않는다|OpenAI no lanzará un modelo llamado GPT-5 en 2024|OpenAI ne lancera pas de modèle nommé GPT-5 en 2024|OpenAI veröffentlicht 2024 kein Modell namens GPT-5|A OpenAI não lançará um modelo chamado GPT-5 em 2024
整合出接近人类能力的 AI 至少还要十年|Integrating AI abilities near human level will take at least a decade|人間に近い能力を統合した AI には最低 10 年必要|인간 수준에 가까운 능력을 통합한 AI에는 최소 10년이 걸린다|Integrar capacidades de IA cercanas al nivel humano llevará al menos una década|Réunir des capacités proches du niveau humain prendra au moins dix ans|KI mit gebündelten, fast menschlichen Fähigkeiten braucht mindestens zehn Jahre|Integrar capacidades de IA próximas às humanas levará ao menos dez anos
AI 的推理能力可能优于人类|AI could reason better than humans in five years|5 年後には AI の推論力が人間を上回る可能性|5년 후 AI의 추론 능력이 인간을 앞설 수 있다|La IA podría razonar mejor que los humanos en cinco años|Dans cinq ans, l’IA pourrait mieux raisonner que les humains|KI könnte in fünf Jahren besser schlussfolgern als Menschen|A IA pode raciocinar melhor que os humanos em cinco anos
超人智能可能在五至二十年内出现|Superhuman intelligence could emerge in five to twenty years (95% interval)|超人的知能は 5〜20 年で登場し得る（95% 区間）|초인적 지능이 5~20년 내에 등장할 수 있다(95% 구간)|La inteligencia sobrehumana podría surgir en 5 a 20 años (intervalo del 95 %)|Une intelligence surhumaine pourrait émerger dans 5 à 20 ans (intervalle de 95 %)|Übermenschliche Intelligenz könnte in 5 bis 20 Jahren entstehen (95-%-Intervall)|A inteligência sobre-humana pode surgir em 5 a 20 anos (intervalo de 95%)
全球基础大模型最终可能只剩十个以内|Ten or fewer foundation models might ultimately remain worldwide|世界の基盤モデルは最終的に 10 以下になる可能性|전 세계 기반 모델이 결국 10개 이하로 줄 수 있다|Podrían quedar diez modelos fundacionales o menos en todo el mundo|Il pourrait rester au plus dix modèles de fondation dans le monde|Weltweit könnten höchstens zehn Basismodelle übrig bleiben|Podem restar no máximo dez modelos de base no mundo
三至六个月内，AI 或将编写九成代码|AI could write 90% of code within three to six months|3〜6 か月でコードの 90% を AI が書く可能性|3~6개월 내 AI가 코드의 90%를 작성할 수 있다|La IA podría escribir el 90 % del código en tres a seis meses|L’IA pourrait écrire 90 % du code dans trois à six mois|KI könnte in drei bis sechs Monaten 90 % des Codes schreiben|A IA pode escrever 90% do código em três a seis meses
机器人或将开始承担现实世界的任务|Robots may start doing real-world tasks in 2027|2027 年にはロボットが現実世界で作業を始める可能性|2027년 로봇이 현실 세계의 작업을 맡기 시작할 수 있다|Los robots podrían empezar a realizar tareas reales en 2027|Les robots pourraient commencer à effectuer des tâches concrètes en 2027|Roboter könnten 2027 erste Aufgaben in der realen Welt übernehmen|Robôs podem começar a executar tarefas no mundo real em 2027
跨领域超越专家的强大 AI 最快一两年内出现|AI surpassing experts in many fields could arrive in a year or two, or much later|多分野で専門家を超える AI は最短 1〜2 年、大幅に遅れる可能性も|여러 분야의 전문가를 넘는 AI가 빠르면 1~2년 후, 훨씬 늦게 나올 수도 있다|La IA que supere a expertos en varios campos podría llegar en uno o dos años, o mucho después|Une IA dépassant les experts dans plusieurs domaines pourrait arriver dans un an ou deux, voire bien plus tard|KI könnte Fachleute vieler Gebiete in ein bis zwei Jahren übertreffen, vielleicht auch viel später|Uma IA superior a especialistas de várias áreas pode surgir em um ou dois anos ou bem mais tarde
人们可能同时管理多组 AI 智能体|People could manage multiple teams of AI agents at once|複数の AI エージェント集団を同時に管理する時代へ|여러 AI 에이전트 팀을 동시에 관리할 수 있다|Podríamos dirigir varios equipos de agentes de IA a la vez|On pourrait gérer plusieurs équipes d’agents IA à la fois|Menschen könnten mehrere KI-Agententeams gleichzeitig leiten|Pessoas podem gerenciar várias equipes de agentes de IA ao mesmo tempo
AI 的智能可能超过全人类的总和|AI could surpass the combined intelligence of humanity by 2029|2029 年までに AI が全人類の知能の総和を超える可能性|2029년까지 AI가 인류 전체의 지능 총합을 넘을 수 있다|La IA podría superar la inteligencia conjunta de la humanidad para 2029|L’IA pourrait dépasser l’intelligence cumulée de l’humanité d’ici 2029|KI könnte bis 2029 die gesamte menschliche Intelligenz übertreffen|A IA pode superar a inteligência combinada da humanidade até 2029
超级智能可能在本十年内出现|Superintelligence could emerge before the 2020s end|2020 年代中に超知能が登場する可能性|2020년대 안에 초지능이 등장할 수 있다|La superinteligencia podría surgir antes de acabar los años 2020|La superintelligence pourrait apparaître avant la fin des années 2020|Superintelligenz könnte noch in den 2020er-Jahren entstehen|A superinteligência pode surgir antes do fim da década de 2020
超级智能可能使人类失去主导权，甚至走向灭绝|Superintelligence could leave humanity powerless or even extinct|超知能によって人類が主導権を失い、絶滅する恐れも|초지능으로 인류가 주도권을 잃거나 멸종할 수 있다|La superinteligencia podría quitar el control a la humanidad o causar su extinción|La superintelligence pourrait priver l’humanité de tout contrôle, voire causer son extinction|Superintelligenz könnte der Menschheit die Kontrolle nehmen oder sie auslöschen|A superinteligência pode tirar o controle da humanidade ou levá-la à extinção
基本收入缓解贫困，财富差距却继续扩大|In the slowdown scenario, basic income eases poverty but the wealth gap grows|減速シナリオではベーシックインカムで貧困が緩和し、資産格差は拡大|감속 시나리오에서 기본소득으로 빈곤이 완화되지만 자산 격차는 커진다|En el escenario de desaceleración, la renta básica alivia la pobreza pero crece la desigualdad patrimonial|Dans le scénario de ralentissement, le revenu de base réduit la pauvreté mais les écarts de richesse augmentent|Im langsameren Szenario lindert das Grundeinkommen Armut, doch die Vermögenslücke wächst|No cenário de desaceleração, a renda básica reduz a pobreza mas aumenta a desigualdade patrimonial
亚马逊预计 AI 将使公司职员总数减少|Amazon expects AI to reduce its corporate workforce over the next few years|Amazon は今後数年で AI による本社系従業員数の減少を予想|아마존은 향후 수년간 AI로 사무직 인원이 감소할 것으로 본다|Amazon prevé que la IA reduzca su plantilla de oficina en los próximos años|Amazon prévoit que l’IA réduira ses effectifs de bureau dans les prochaines années|Amazon erwartet in den nächsten Jahren durch KI weniger Bürostellen|A Amazon prevê que a IA reduzirá seu quadro administrativo nos próximos anos
编程智能体可能引发标志性安全事故|Coding agents could trigger a landmark security incident in 2026|2026 年にコーディングエージェントが重大なセキュリティ事故を招く可能性|2026년 코딩 에이전트가 상징적인 보안 사고를 일으킬 수 있다|Los agentes de programación podrían causar un incidente de seguridad histórico en 2026|Des agents de programmation pourraient causer un incident de sécurité marquant en 2026|Programmieragenten könnten 2026 einen folgenreichen Sicherheitsvorfall auslösen|Agentes de programação podem causar um incidente de segurança marcante em 2026
首批智能体或将加入劳动力队伍，改变企业产出|The first AI agents may join the workforce in 2025 and change company output|2025 年に初の AI エージェントが働き始め企業の成果を変える可能性|2025년 첫 AI 에이전트가 인력에 합류해 기업 성과를 바꿀 수 있다|Los primeros agentes de IA podrían incorporarse al trabajo en 2025 y cambiar la producción empresarial|Les premiers agents IA pourraient rejoindre les équipes en 2025 et modifier la production des entreprises|Erste KI-Agenten könnten 2025 mitarbeiten und die Leistung von Unternehmen verändern|Os primeiros agentes de IA podem começar a trabalhar em 2025 e mudar a produção das empresas
AI 可能比任何一个人都聪明|AI could become smarter than any individual by 2025|2025 年までに AI がどの個人よりも賢くなる可能性|2025년까지 AI가 어떤 개인보다도 똑똑해질 수 있다|La IA podría ser más inteligente que cualquier persona en 2025|L’IA pourrait être plus intelligente que n’importe quel individu en 2025|KI könnte 2025 intelligenter sein als jeder einzelne Mensch|A IA pode ser mais inteligente que qualquer pessoa em 2025
重复性职业将被替代，建立信任更显重要|Repetitive jobs will be replaced and building trust will matter more|反復的な仕事が代替され、信頼構築がより重要になる|반복 직업이 대체되고 신뢰 형성이 더 중요해진다|Se sustituirán los empleos repetitivos y será más importante generar confianza|Les emplois répétitifs seront remplacés et la confiance gagnera en importance|Routineberufe werden ersetzt und Vertrauensaufbau wird wichtiger|Empregos repetitivos serão substituídos e construir confiança será mais importante
用自然语言交代需求，智能体替你跨应用办事|Within five years, agents will act across apps on natural-language instructions|5 年以内に自然言語で頼むとエージェントがアプリを横断して作業する|5년 내 자연어 지시로 에이전트가 여러 앱에서 작업한다|En cinco años, los agentes actuarán en varias aplicaciones siguiendo instrucciones en lenguaje natural|D’ici cinq ans, des agents agiront dans plusieurs applications sur simple demande en langage naturel|In fünf Jahren arbeiten Agenten auf Zuruf in mehreren Apps|Em cinco anos, agentes atuarão em vários aplicativos seguindo instruções em linguagem natural
智能体或可独立完成需人类数周的软件任务|Within a decade, agents could independently do software tasks that take people weeks|10 年以内に人間なら数週間かかる開発作業をエージェントが単独で行う可能性|10년 안에 사람이 수주 걸리는 개발 작업을 에이전트가 혼자 할 수 있다|En menos de diez años, los agentes podrían completar solos tareas de software que llevan semanas a una persona|En moins de dix ans, des agents pourraient réaliser seuls des tâches logicielles demandant des semaines aux humains|In weniger als zehn Jahren könnten Agenten eigenständig wochenlange Softwareaufgaben erledigen|Em menos de dez anos, agentes podem realizar sozinhos tarefas de software que levam semanas para humanos
部分研究者给极端灾难至少一成的可能性|Some researchers put the chance of extreme catastrophe at 10% or higher|一部の研究者は極端な大惨事の確率を 10% 以上と推定|일부 연구자는 극단적 재앙 확률을 10% 이상으로 본다|Algunos investigadores estiman en al menos un 10 % la probabilidad de una catástrofe extrema|Certains chercheurs estiment à au moins 10 % le risque de catastrophe extrême|Einige Forschende schätzen das Risiko einer extremen Katastrophe auf mindestens 10 %|Alguns pesquisadores estimam em pelo menos 10% a chance de catástrofe extrema
机器在所有任务上胜过人的概率或达 10%|Researchers estimate a 10% chance machines outperform people at all tasks by 2027|調査では 2027 年までに機械が全作業で人を超える確率は 10%|설문 추정상 2027년까지 기계가 모든 과제에서 인간을 앞설 확률은 10%|La encuesta estima un 10 % de probabilidad de que las máquinas superen a los humanos en todas las tareas para 2027|Selon l’enquête, les machines ont 10 % de chances de surpasser les humains dans toutes les tâches d’ici 2027|Umfrage ergibt 10 % Chance, dass Maschinen bis 2027 bei allen Aufgaben besser sind als Menschen|Pesquisa estima 10% de chance de máquinas superarem humanos em todas as tarefas até 2027
机器全面超越人类的预测中位年份为 2047 年|2047 is the median forecast for machines outperforming people at all tasks|機械がすべての作業で人間を超える予測年の中央値は 2047 年|기계가 모든 과제에서 인간을 앞서는 예측 연도 중앙값은 2047년|2047 es la mediana prevista para que las máquinas superen a los humanos en todas las tareas|2047 est l’année médiane prévue pour que les machines surpassent les humains dans toutes les tâches|2047 ist der Median für die Überlegenheit von Maschinen bei allen Aufgaben|2047 é a mediana prevista para máquinas superarem humanos em todas as tarefas
所有职业都可完全自动化的中位预测落在 2116 年|2116 is the median forecast for full automation of all occupations to be possible|全職業の完全自動化が可能になる予測年の中央値は 2116 年|모든 직업의 완전 자동화가 가능해지는 예측 연도 중앙값은 2116년|2116 es la mediana prevista para que sea posible automatizar por completo todas las profesiones|2116 est l’année médiane prévue pour pouvoir automatiser entièrement tous les métiers|2116 ist der Median für die mögliche Vollautomatisierung aller Berufe|2116 é a mediana prevista para a possibilidade de automatizar totalmente todas as profissões
多数认知任务达到人类水平的 AGI 或在几年内出现|AGI matching humans on most cognitive tasks may emerge within a few years|大半の認知課題で人間並みの AGI が数年以内に登場する可能性|대부분의 인지 과제에서 인간 수준인 AGI가 수년 내 등장할 수 있다|En pocos años podría surgir una IA general de nivel humano en la mayoría de las tareas cognitivas|Une IA générale de niveau humain pour la plupart des tâches cognitives pourrait apparaître dans quelques années|Allgemeine KI könnte bei den meisten Denkaufgaben in wenigen Jahren menschliches Niveau erreichen|Em poucos anos pode surgir uma IA geral de nível humano na maioria das tarefas cognitivas
AI 的影响可能开始比肩工业革命和科学革命|Within a decade AI could begin to rival the impact of the Industrial and Scientific Revolutions|10 年以内に AI の影響が産業革命や科学革命に匹敵し始める可能性|10년 내 AI의 영향이 산업혁명과 과학혁명에 버금갈 수 있다|En una década, el impacto de la IA podría empezar a equipararse al de las revoluciones industrial y científica|En dix ans, l’IA pourrait commencer à rivaliser avec les révolutions industrielle et scientifique par son impact|Binnen zehn Jahren könnte KI ähnlich folgenreich werden wie die industrielle und die wissenschaftliche Revolution|Em uma década, o impacto da IA pode começar a se equiparar ao das revoluções industrial e científica
阿里云全球数据中心规模目标超过 20 GW|Alibaba Cloud aims to exceed 20 GW of global data center capacity by 2032|Alibaba Cloud は 2032 年までに世界のデータセンター容量 20 GW 超を目指す|알리바바 클라우드는 2032년까지 세계 데이터센터 용량 20GW 초과를 목표로 한다|Alibaba Cloud aspira a superar los 20 GW de capacidad mundial de centros de datos para 2032|Alibaba Cloud vise plus de 20 GW de capacité mondiale de centres de données d’ici 2032|Alibaba Cloud strebt bis 2032 weltweit über 20 GW Rechenzentrumskapazität an|A Alibaba Cloud quer superar 20 GW de capacidade global em centros de dados até 2032
若 AI 能接手几乎所有工作，社会或陷入大规模动荡|In a pessimistic scenario, widespread unrest follows if AI can take over almost all jobs|悲観シナリオでは AI がほぼ全職を担えると大規模な社会不安が起こり得る|비관적 시나리오에서 AI가 거의 모든 일을 맡을 수 있다면 대규모 사회 불안이 생길 수 있다|En el escenario pesimista, si la IA asume casi todos los trabajos podría haber disturbios generalizados|Dans le scénario pessimiste, des troubles massifs pourraient survenir si l’IA peut assurer presque tous les emplois|Im pessimistischen Szenario drohen Unruhen, wenn KI fast alle Arbeiten übernehmen kann|No cenário pessimista, pode haver agitação social se a IA puder assumir quase todos os empregos
生成式 AI 辅助的调查报道可能获得普利策奖|Investigative reporting assisted by generative AI could win a Pulitzer within three years|生成 AI を使った調査報道が 3 年以内にピュリツァー賞を受賞する可能性|생성형 AI를 활용한 탐사 보도가 3년 내 퓰리처상을 받을 수 있다|Una investigación periodística con IA generativa podría ganar un Pulitzer en tres años|Une enquête journalistique aidée par l’IA générative pourrait gagner un Pulitzer d’ici trois ans|Eine mit generativer KI erstellte Recherche könnte in drei Jahren einen Pulitzerpreis gewinnen|Uma reportagem investigativa com IA generativa pode ganhar um Pulitzer em três anos
主要靠 AI 辅助编程的新浏览器或将问世|A new browser coded mostly with AI assistance could appear within three years|3 年以内に主に AI の支援で開発されたブラウザーが登場する可能性|주로 AI의 도움으로 개발된 브라우저가 3년 내 등장할 수 있다|En tres años podría aparecer un navegador programado en su mayor parte con ayuda de IA|Un navigateur codé principalement avec l’aide de l’IA pourrait apparaître d’ici trois ans|In drei Jahren könnte ein überwiegend mit KI-Hilfe programmierter Browser erscheinen|Um navegador programado principalmente com ajuda de IA pode surgir em três anos
AI 可能自主提出并解决重要科学问题|AI could independently pose and solve major scientific problems in five to ten years|5〜10 年以内に AI が重要な科学的問題を自ら提起し解決する可能性|5~10년 내 AI가 중요한 과학 문제를 스스로 제기하고 풀 수 있다|La IA podría plantear y resolver por sí sola grandes problemas científicos en cinco a diez años|L’IA pourrait poser et résoudre seule de grands problèmes scientifiques dans cinq à dix ans|In fünf bis zehn Jahren könnte KI selbst wichtige wissenschaftliche Fragen stellen und lösen|A IA pode formular e resolver sozinha grandes problemas científicos em cinco a dez anos
专用智能体将从消费端走向各个行业|Specialized agents will expand from consumer use into industries in three to five years|3〜5 年で特化型エージェントが消費者向けから各産業に広がる|3~5년 안에 특화 에이전트가 소비자용에서 각 산업으로 확대된다|Los agentes especializados pasarán del consumo a diversos sectores en tres a cinco años|En trois à cinq ans, les agents spécialisés passeront du grand public à divers secteurs|Spezialagenten verbreiten sich in drei bis fünf Jahren vom Privatbereich in die Wirtschaft|Agentes especializados chegarão do uso pessoal a vários setores em três a cinco anos
十二个月内，AI 或将编写几乎所有代码|AI could write nearly all code within twelve months|12 か月以内に AI がほぼすべてのコードを書く可能性|12개월 내 AI가 거의 모든 코드를 작성할 수 있다|La IA podría escribir casi todo el código en doce meses|L’IA pourrait écrire presque tout le code d’ici douze mois|KI könnte binnen zwölf Monaten fast den gesamten Code schreiben|A IA pode escrever quase todo o código em doze meses`);
 const pairs='万萬与與专專业業两兩严嚴个個为為举舉义義乐樂习習书書争爭亚亞产產仅僅从從仓倉们們价價优優会會传傳伦倫伪偽体體储儲关關兴興内內写寫冲沖决決况況净凈准準减減几幾凭憑凯凱击擊划劃则則创創删刪别別办辦务務动動劳勞势勢区區华華协協单單却卻历歷压壓参參发發变變台臺号號吗嗎启啟吴吳员員响響团團围圍国國图圖场場声聲处處备備复復够夠头頭奖獎奥奧学學实實宽寬对對导導将將尔爾尝嘗层層届屆属屬岗崗岛島师師带帶帮幫广廣库庫应應开開异異张張强強归歸当當录錄彦彥径徑忆憶态態总總户戶执執扩擴扬揚报報担擔择擇损損据據数數断斷无無时時显顯暂暫术術机機杂雜权權条條来來杨楊极極构構标標栈棧栖棲样樣档檔检檢槛檻欧歐汇匯沟溝没沒测測济濟浏瀏满滿潜潛灭滅灾災点點状狀独獨献獻环環现現电電监監盖蓋盘盤码碼础礎确確离離种種称稱竞競筛篩签簽简簡类類紧緊约約级級纳納线線组組织織终終绍紹经經结結绘繪给給绝絕统統继繼绩績续續维維综綜缓緩编編网網职職联聯聪聰胆膽胜勝胶膠脚腳节節苏蘇荡蕩莱萊获獲营營萨薩虽雖补補见見观觀规規视視览覽计計订訂认認讨討让讓议議记記许許论論设設访訪证證评評识識词詞试試话話询詢该該详詳语語误誤说說请請诺諾读讀谁誰调調谈談负負财財责責败敗账賬质質贫貧购購费費贾賈资資赖賴赛賽赢贏趋趨跃躍踪蹤车車转轉轮輪软軟轴軸轻輕载載较較辅輔辆輛辑輯输輸辞辭达達迁遷过過运運还還这這进進远遠连連适適选選逊遜遥遙邮郵铭銘链鏈键鍵长長门門闭閉问問间間闻聞阅閱阈閾队隊阶階际際险險随隨隐隱难難静靜韦韋页頁顶頂项項顺順须須顾顧顿頓预預领領频頻题題额額风風饱飽马馬驶駛驾駕验驗鳌鰲齐齊围圍语語编編';
 const traditional=new Map(pairs.match(/../gu).map(s=>[s[0],s[1]]));
 const tw=s=>s.replace(/[一-鿿]/g,c=>traditional.get(c)||c)
  .replaceAll('軟件','軟體').replaceAll('硬件','硬體').replaceAll('數據庫','資料庫')
  .replaceAll('聯系','聯繫').replaceAll('聯系方式','聯絡方式').replaceAll('界面語言','介面語言').replaceAll('默認','預設')
  .replaceAll('信息','資訊').replaceAll('網絡','網路').replaceAll('程序','程式').replaceAll('視頻','影片').replaceAll('郵箱','信箱')
  .replaceAll('編程','程式設計').replaceAll('代碼','程式碼').replaceAll('文件','檔案').replaceAll('下載日歷','下載日曆').replaceAll('日歷','日曆')
  .replaceAll('頭發','頭髮').replaceAll('重復','重複').replaceAll('復制','複製').replaceAll('准確','準確').replaceAll('標准','標準')
  .replaceAll('人工智能','人工智慧').replaceAll('裏','裡').replaceAll('後臺','後台');
 const names={
 '李开复':'Kai-Fu Lee','李彦宏':'Robin Li','张亚勤':'Ya-Qin Zhang','吴泳铭':'Eddie Wu',
 'Daniel Kokotajlo 等':'Daniel Kokotajlo et al.','Anca Dragan 等':'Anca Dragan et al.','Katja Grace 等':'Katja Grace et al.',
 'Jan Leike、Ilya Sutskever':'Jan Leike & Ilya Sutskever'
 };
 const roles={
 'OpenAI 联合创始成员':'OpenAI · Founding team','OpenAI · 超级对齐联合署名':'OpenAI Superalignment · @联合署名',
 '零一万物创始人':'01.AI · @创始人','百度创始人 · 文心大模型':'Baidu · @创始人 · ERNIE','阿里巴巴集团 CEO':'Alibaba Group · CEO',
 '模型能力评估研究团队':'METR · @研究机构','微软联合创始人':'Microsoft · @联合创始人',
 'Django 联合创始人 · AI 工具开发者':'Django · @联合创始人','Meta AI 首席科学家（发言时）':'Meta AI · Chief Scientist · @发言时',
 '多伦多大学教授 · 深度学习研究者':'University of Toronto · @研究者','Mila 创始人 · 深度学习研究者':'Mila · @创始人',
 '清华大学智能产业研究院院长':'Tsinghua University · AIR','OpenAI 首席产品官（发言时）':'OpenAI · CPO · @发言时',
 'Anthropic 联合创始人':'Anthropic · @联合创始人','OpenAI 联合创始人':'OpenAI · @联合创始人',
 'Google DeepMind 联合创始人':'Google DeepMind · @联合创始人','xAI 创始人 · Tesla CEO':'xAI · @创始人 · Tesla CEO'
 };
 const lookup=key=>words.get(key)?.[ids.indexOf(lang)-2];
 const alias={
 '暂无可判定样本':'尚无可判定样本','查看预言库':'浏览预言库','浏览器未开放本地存储，本次更改仅在当前页有效':'浏览器禁止存储，选择仅在本页有效',
 '请求未成功。':'请求失败，请稍后再试。','服务暂不可用，请稍后重试。':'请求失败，请稍后再试。','邮箱格式有误。':'请输入有效的邮箱。'
 };
 function t(input){
  const s=String(input??'');
  if(lang==='zh-CN'||!s)return s;
  if(lang==='zh-TW')return tw(s);
  if(titleMap.has(s))return titleMap.get(s)[ids.indexOf(lang)-2];
  if(Object.hasOwn(names,s))return names[s];
  if(Object.hasOwn(roles,s))return roles[s].replace(/@([一-鿿]+)/g,(_,k)=>lookup(k));
  if(Object.hasOwn(alias,s))return lookup(alias[s]);
  if(words.has(s))return lookup(s);
  if(!/[一-鿿]/.test(s))return s;
  if(s.length>'此次没有成功获取数据。'.length&&s.startsWith('此次没有成功获取数据。'))return t('此次没有成功获取数据。')+' '+t(s.slice('此次没有成功获取数据。'.length));
  if(s.startsWith('查看 ')&&s.endsWith(' 的全部档案'))return t('查看全部')+' · '+t(s.slice(3,-6));
  if(s.includes('。 '))return s.split(/(?<=。) /).map(t).join(' ');
  if(s.includes(' · '))return s.split(' · ').map(t).join(' · ');
  if(s.endsWith('。')&&s.includes('。')&&s.split('。').length>2)return s.match(/[^。]+。/gu).map(t).join(' ');
  // Composed labels may contain timestamps, counts, or two sentences.
  return s.replace(/（北京时间）|[一-鿿“”，、]+。?/gu,part=>lookup(part)??(part.endsWith('。')&&words.has(part.slice(0,-1))?lookup(part.slice(0,-1))+'.':part)).replace(/。$/u,'.');
 }
 function keywords(...fields){
   return fields.flatMap(s=>[s,tw(s),...(titleMap.get(s)||words.get(s)||[]),Object.hasOwn(names,s)?names[s]:'',Object.hasOwn(roles,s)?roles[s]:'']).join(' ');
 }
 // Keep original nodes, form values, focus, filters, votes, and dialog state across switches.
 const originals=new WeakMap(),attrs=new WeakMap();
 function paint(node){
  if(node.nodeType===Node.TEXT_NODE){
   if(!originals.has(node)){
    if(!/[一-鿿]/.test(node.data))return;
    originals.set(node,node.data);
   }
   const raw=originals.get(node), changed=raw.replace(/^(\s*)(.*?)(\s*)$/su,(_,a,b,c)=>a+t(b)+c);
   if(changed!==node.data)node.data=changed;
   return;
  }
  if(node.nodeType!==Node.ELEMENT_NODE||node.matches('svg,script,style,noscript,[data-original],textarea'))return;
  if(node.tagName==='OPTION'&&!node.hasAttribute('value'))node.value=node.textContent;
  for(const attr of ['aria-label','title','placeholder']){
    if(!node.hasAttribute(attr))continue;
    if(!attrs.has(node))attrs.set(node,{});
    const record=attrs.get(node);
    record[attr]??=node.getAttribute(attr);
    const value=t(record[attr]);
    if(node.getAttribute(attr)!==value)node.setAttribute(attr,value);
  }
  if(node===selector)return;
  for(const child of node.childNodes)paint(child);
 }
 function apply(){
  const root=document.documentElement;
  root.lang=lang; root.classList.toggle('international',!lang.startsWith('zh'));
  document.title=t('AI 末日预言录')+' · '+t('奇点档案');
  document.querySelector('meta[name="description"]').content=t('追踪 AI 领袖的公开预测，查阅原始发言，核对哪些已经实现。');
  selector.value=lang;
  document.getElementById('languageName').textContent=locales[lang];
  paint(document.body);
 }
 selector.addEventListener('change',()=>{
   lang=selector.value;
   try{localStorage.setItem(storeKey,lang)}catch{}
   try{
     const u=new URL(location.href);
     if(u.searchParams.has('lang')){u.searchParams.set('lang',lang);history.replaceState(null,'',u.href)}
   }catch{}
   apply();
 });
 // Later renders replace subtrees. Translate new nodes only, leaving all source data intact.
 const observer=new MutationObserver(changes=>{
   for(const c of changes)for(const n of c.addedNodes)if(n.isConnected&&!n.parentElement?.closest('[data-original],textarea'))paint(n);
 });
 apply();
 observer.observe(document.body,{childList:true,subtree:true});
 return {t,resolve,keywords,get lang(){return lang},get international(){return !lang.startsWith('zh')}};
})();
