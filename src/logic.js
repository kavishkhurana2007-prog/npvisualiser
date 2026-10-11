import './logic-core.js';

// ESM facade for the standalone browser logic core. This keeps tests and the
// classic-script file:// app on the exact same implementation.
const logic = globalThis.DriveLogic;
export const demoFormula = logic.demoFormula;
export const keyScheme = logic.keyScheme;
export const keysFor = logic.keysFor;
export const parseFormula = logic.parseFormula;
export const generateLevel = logic.generateLevel;
export const validateFormula = logic.validateFormula;
export const literalValue = logic.literalValue;
export const evaluateClause = logic.evaluateClause;
export const verifyCertificate = logic.verifyCertificate;
export const assignmentFromChoices = logic.assignmentFromChoices;
export const branchValueFromLane = logic.branchValueFromLane;
export const keyForLiteral = logic.keyForLiteral;
export const gateKeyMap = logic.gateKeyMap;
export const searchCounts = logic.searchCounts;
export const clauseLabel = logic.clauseLabel;
