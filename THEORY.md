# Theory behind the route

## Formula-to-road encoding

The demo formula is `(x1 OR NOT x2 OR x3) AND (NOT x1 OR x2 OR x4) AND (x2 OR NOT x3 OR NOT x4)`. The formula editor accepts conjunctions of clauses containing one to three literals. Each distinct variable creates one binary intersection; each clause creates one gate. A positive literal accepts the variable's TRUE key and a negated literal accepts its FALSE key. The gate opens if at least one accepted key was collected. The finish is reachable exactly when every clause gate opens.

The same structured formula drives gate rendering and evaluation. Inputs wider than three literals or outside this 3-CNF syntax are rejected; the app does not pretend to convert arbitrary SAT formulas. A Tseitin conversion would be needed for general formulas and could introduce auxiliary variables.

## NP and certificates

Given an assignment and a formula with `n` variables and `m` clauses, checking every literal and clause takes time linear in the encoded formula size. The collected keys form a certificate for a proposed route. NP means YES instances have certificates verifiable in polynomial time; it does not mean finding a satisfying assignment is necessarily easy. A failed run only rejects that attempted assignment, not all possible assignments.

## Reduction and the general road problem

The decision problem is: given a valid generated road-level instance, does there exist a sequence of legal route choices that reaches the finish? Map a supported 3-SAT formula to `n` binary intersections and `m` gates in polynomial time. If the formula is satisfiable, choose the corresponding truth-value key at each intersection; each clause has a true literal and its gate opens. Conversely, a completable route gives an assignment that opens every gate, so every clause is satisfied. Thus the generated level is completable if and only if the formula is satisfiable.

Because 3-SAT is NP-hard, this polynomial-time reduction establishes NP-hardness for the general family of faithfully generated road instances, not for the one fixed demo. A proposed assignment can also be verified in polynomial time, so the abstract decision problem is in NP and is NP-complete under this encoding. This conclusion assumes every supported formula is represented faithfully. The app renderer is a stylized 2D canvas scene; it demonstrates the abstract encoding rather than physical collision mechanics.

## Search

There are `2^n` assignments for `n` variables. Brute force can test them, but this does not prove every algorithm needs exponential time. Whether SAT has a polynomial-time algorithm is the P versus NP question.
