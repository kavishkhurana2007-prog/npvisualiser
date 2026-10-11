// Standalone Boolean logic engine shared by the browser and the test facade.
(function(root){
  'use strict';
  const demoFormula = {
    variables: ['x1','x2','x3','x4'],
    clauses: [
      [{variable:'x1',negated:false},{variable:'x2',negated:true},{variable:'x3',negated:false}],
      [{variable:'x1',negated:true},{variable:'x2',negated:false},{variable:'x4',negated:false}],
      [{variable:'x2',negated:false},{variable:'x3',negated:true},{variable:'x4',negated:true}]
    ]
  };
  // False keys are collected on the left branch; true keys on the right.
  // Shape is constant within each variable pair for color-independent identification.
  const keyScheme = {
    x1:{false:{color:'Red',hex:'#e45f68',shape:'●',icon:'circle'},true:{color:'Blue',hex:'#5b9bf2',shape:'◇',icon:'diamond'}},
    x2:{false:{color:'Green',hex:'#62c98a',shape:'■',icon:'square'},true:{color:'Yellow',hex:'#e8ca56',shape:'▲',icon:'triangle'}},
    x3:{false:{color:'Brown',hex:'#b17e55',shape:'★',icon:'star'},true:{color:'Orange',hex:'#f19a4e',shape:'⬢',icon:'hexagon'}},
    x4:{false:{color:'Pink',hex:'#e58cab',shape:'⬟',icon:'pentagon'},true:{color:'Cyan',hex:'#59d5d1',shape:'✚',icon:'cross'}}
  };
  const extraColors=[['Violet','#b59af4','⬣','hexagon'],['Teal','#48cbb5','✦','star'],['Coral','#ff8d6e','⬟','pentagon'],['Lavender','#d18bbf','✚','cross'],['Lime','#a8d65e','▲','triangle'],['Slate','#9baeb8','■','square']];
  const extraShapes=['⬣','✦','⬟','✚','▲','■','◆','☾','☼','♣','♦','♥','♠','♧','♢','♤','⚑','✪','☘','☯','☂','✿','⬡','◈','◉','✧','⬥','⬦','◐','◑','◒','◓','⊙','⊗','⊕','⊖','⊞','⊠','⋆','※','⁕','✣','✤','✥','✩','✫','✬','✭','✮','✯','✰','❖','❂','❃','❉','❋','✺','✹','✸','✷','✶','✵','✴','✳','✲','✱','✢','✠','✜','✛','✚','✙','✘','✖','✕','✣','✤','✥','✦','✧','✪','✫','✬','✭','✮','✯','✰'];
  const schemeCache={...keyScheme};let nextCustomIndex=4;
  function keysFor(v){if(schemeCache[v])return schemeCache[v];const i=nextCustomIndex++;const p=extraColors[Math.floor(Math.max(0,i-4)/4)%extraColors.length],alt=extraColors[(Math.floor(Math.max(0,i-4)/4)+1)%extraColors.length],suffix=String(i+1).replace(/[0-9]/g,d=>'₀₁₂₃₄₅₆₇₈₉'[Number(d)]),falseShape=extraShapes[(i*2)%extraShapes.length]+suffix,trueShape=extraShapes[(i*2+1)%extraShapes.length]+suffix;return schemeCache[v]={false:{color:p[0],hex:p[1],shape:falseShape,icon:p[3]},true:{color:alt[0],hex:alt[1],shape:trueShape,icon:alt[3]}};}
  function parseFormula(source){
    const tokens=String(source).match(/\s*(NOT|AND|OR|[!&|()]|[A-Za-z][A-Za-z0-9_]*)\s*/gi)||[];
    const compact=String(source).replace(/\s+/g,'');if(tokens.join('').replace(/\s+/g,'')!==compact)throw new Error('Unsupported character in formula. Use variable names, NOT or !, AND, OR, and parentheses.');
    let i=0;const peek=()=>tokens[i]?.trim().toUpperCase(),take=()=>tokens[i++]?.trim();
    function atom(){if(peek()==='NOT'||peek()==='!'){take();return{type:'not',child:atom()};}if(peek()==='('){take();const n=orExpr();if(take()!==')')throw new Error('Missing closing parenthesis.');return n;}const t=take();if(!t||! /^[A-Za-z][A-Za-z0-9_]*$/.test(t))throw new Error('Expected a variable such as x1.');return{type:'lit',variable:t,negated:false};}
    function andExpr(){let n=atom();while(peek()==='AND'||peek()==='&'){take();n={type:'and',left:n,right:atom()};}return n;}
    function orExpr(){let n=andExpr();while(peek()==='OR'||peek()==='|'){take();n={type:'or',left:n,right:andExpr()};}return n;}
    const ast=orExpr();if(i<tokens.length)throw new Error(`Unexpected token: ${take()}`);
    const clauses=[];function flattenAnd(n){if(n.type==='and'){flattenAnd(n.left);flattenAnd(n.right);}else clauses.push(n);}flattenAnd(ast);
    const vars=new Set();const flat=[];for(const clause of clauses){const lits=[];function flattenOr(n,neg=false){if(n.type==='not')return flattenOr(n.child,!neg);if(n.type==='or'){if(neg)throw new Error('Negation of a compound clause is unsupported.');flattenOr(n.left);flattenOr(n.right);return;}if(n.type!=='lit')throw new Error('Use an AND of OR clauses (3-CNF).');vars.add(n.variable);lits.push({variable:n.variable,negated:neg});}flattenOr(clause);if(!lits.length)throw new Error('Clauses cannot be empty.');if(lits.length>3)throw new Error(`Clause has ${lits.length} literals; road gates support at most 3. Split or convert the formula to 3-CNF first.`);flat.push(lits);}
    const formula={variables:[...vars].sort((a,b)=>a.localeCompare(b,undefined,{numeric:true})),clauses:flat};validateFormula(formula);return formula;
  }
  function validateFormula(f){if(!f||!Array.isArray(f.variables)||!f.variables.length||!Array.isArray(f.clauses)||!f.clauses.length)throw new Error('Formula needs variables and clauses.');if(new Set(f.variables).size!==f.variables.length)throw new Error('Variable names must be unique.');f.clauses.forEach((c,i)=>{if(!Array.isArray(c)||c.length<1||c.length>3)throw new Error(`Clause ${i+1} must contain one to three literals.`);c.forEach(l=>{if(!f.variables.includes(l.variable)||typeof l.negated!=='boolean')throw new Error(`Clause ${i+1} contains an invalid literal.`);});});return true;}
  const literalValue=(literal,assignment)=>typeof assignment[literal.variable]==='boolean'?(literal.negated?!assignment[literal.variable]:assignment[literal.variable]):false;
  const evaluateClause=(clause,assignment)=>clause.some(l=>literalValue(l,assignment));
  function verifyCertificate(formula,assignment){validateFormula(formula);const clauses=formula.clauses.map((clause,i)=>({index:i+1,satisfied:evaluateClause(clause,assignment),literals:clause.map(l=>({...l,value:literalValue(l,assignment)}))}));return{satisfied:clauses.every(c=>c.satisfied),clauses,firstFailed:clauses.find(c=>!c.satisfied)?.index??null};}
  const assignmentFromChoices=choices=>Object.fromEntries(Object.entries(choices).map(([k,v])=>[k,v==='true']));
  const branchValueFromLane=lane=>lane<-.24?false:lane>.24?true:null;
  const keyForLiteral=literal=>({variable:literal.variable,value:!literal.negated,...keysFor(literal.variable)[literal.negated?'false':'true']});
  const gateKeyMap=formula=>formula.clauses.map(clause=>clause.map(keyForLiteral));
  const generateLevel=formula=>{validateFormula(formula);return{formula,intersections:formula.variables.map((variable,index)=>({index,variable,keys:keysFor(variable)})),gates:gateKeyMap(formula).map((keys,index)=>({index,clause:formula.clauses[index],keys})),finishRequiresAllGates:true};};
  const searchCounts=n=>{if(!Number.isInteger(n)||n<0||n>1_000_000)throw new Error('Variable count must be a non-negative integer up to one million.');return{variables:n,assignments:BigInt(2)**BigInt(n)};};
  const clauseLabel=c=>'('+c.map(l=>(l.negated?'¬':'')+l.variable).join(' ∨ ')+')';
  root.DriveLogic={demoFormula,keyScheme,keysFor,parseFormula,generateLevel,validateFormula,literalValue,evaluateClause,verifyCertificate,assignmentFromChoices,branchValueFromLane,keyForLiteral,gateKeyMap,searchCounts,clauseLabel};
})(globalThis);
