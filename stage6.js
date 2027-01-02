/* NSW Mathematics 11–12 syllabuses (2024), taught in Year 11 and Year 12 from 2027.
   Focus areas and outcome codes follow the NSW Curriculum website; outcome wording is shortened.
   Each course joins SYL so "Plan a new lesson" and coverage work the same way as Years 7–10. */
(() => {
const add = (key, name, sub, yr, items) => { SYL[key] = {name, sub, yr, items}; };
add('st11', 'Mathematics Standard', 'Year 11', 'Year 11', [
  ['Formulas and equations', 'MST-11-01', 'Selects and applies algebraic techniques to solve problems involving equations and formulas', 'Substitute into and rearrange formulas; solve linear equations; use formulas from practical contexts'],
  ['Linear relationships', 'MST-11-02', 'Models and interprets linear relationships to solve problems and make predictions in practical contexts', 'Gradient and intercept as rate and starting value; linear models from data and tables; simultaneous linear models'],
  ['Earning money', 'MST-11-03', 'Solves financial problems involving earning money and taxation', 'Wages, salaries, overtime and commission; gross and net pay; income tax and the Medicare levy'],
  ['Managing money', 'MST-11-04', 'Solves financial problems involving budgeting and purchasing', 'Budgets and household bills; GST and discounts; best buys and unit pricing'],
  ['Applications of measurement', 'MST-11-05', 'Solves problems involving measurement in practical contexts', 'Perimeter, area, surface area and volume; error and accuracy; units and conversions'],
  ['Time and location', 'MST-11-06', 'Solves problems involving time and location in practical contexts', 'Time zones and time differences; latitude and longitude; timetables and travel time'],
  ['Networks, paths and trees', 'MST-11-07', 'Applies network techniques to solve network problems', 'Vertices, edges and degree; paths, walks and trails; minimum spanning trees'],
  ['Data analysis', 'MST-11-08', 'Displays and analyses datasets using summary statistics and graphical representations', 'Types of data; measures of centre and spread; comparing datasets with graphs']
]);
add('st1', 'Mathematics Standard 1', 'Year 12', 'Year 12', [
  ['Algebraic relationships', 'MST-12-S1-01', 'Represents and interprets relationships between quantities in algebraic and graphical forms', 'Linear and non-linear models; reading and drawing graphs of practical relationships'],
  ['Investment', 'MST-12-S1-02', 'Solves problems involving simple and compound interest to make financial decisions', 'Simple interest; compound interest by formula and table; comparing investments'],
  ['Depreciation and loans', 'MST-12-S1-03', 'Solves problems involving interest and depreciation to make decisions about loans and credit cards', 'Straight-line and declining-balance depreciation; reducing-balance loans; credit card interest'],
  ['Right-angled triangles', 'MST-12-S1-04', 'Applies Pythagoras’ theorem and trigonometry to right-angled triangle problems', 'Pythagoras’ theorem; sine, cosine and tangent ratios; angles of elevation and depression'],
  ['Ratios and rates', 'MST-12-S1-05', 'Interprets ratios and rates to solve problems in practical contexts', 'Scale drawings and maps; rates such as fuel use and energy; converting rates'],
  ['Bivariate data analysis', 'MST-12-S1-06', 'Displays and interprets bivariate datasets to solve problems and make predictions', 'Scatterplots; describing association; lines of best fit and predictions'],
  ['Relative frequency and probability', 'MST-12-S1-07', 'Models and solves problems involving probabilities of simple and compound events', 'Relative frequency; sample spaces; expected number of outcomes']
]);
add('st2', 'Mathematics Standard 2', 'Year 12', 'Year 12', [
  ['Algebraic relationships', 'MST-12-S2-01', 'Represents relationships between quantities algebraically and graphically in practical contexts', 'Linear, exponential and quadratic models; reciprocal models; solving by graph and by algebra'],
  ['Investment and loans', 'MST-12-S2-02', 'Models financial situations involving interest, depreciation and borrowing money', 'Compound interest; depreciation; reducing-balance loans and credit cards'],
  ['Annuities', 'MST-12-S2-03', 'Solves financial problems involving annuities', 'Future value and present value of an annuity; using tables and recurrence'],
  ['Trigonometry', 'MST-12-S2-04', 'Applies trigonometry to right-angled and non-right-angled triangles', 'Sine and cosine rules; area of a triangle; bearings and compass radial surveys'],
  ['Ratios and rates', 'MST-12-S2-05', 'Solves practical problems involving ratios and rates', 'Scale drawings and plans; rates of energy, fuel and heart rate; unit conversions'],
  ['Network flow', 'MST-12-S2-06', 'Applies network flow concepts to model decisions in practical contexts', 'Flow networks; cuts and capacity; maximum flow–minimum cut'],
  ['Critical path analysis', 'MST-12-S2-07', 'Applies critical path analysis to model decisions in practical contexts', 'Activity charts and networks; earliest and latest start times; float and critical path'],
  ['Bivariate data analysis', 'MST-12-S2-08', 'Analyses bivariate datasets using statistical processes', 'Scatterplots and correlation coefficient; least-squares regression; interpolation and extrapolation'],
  ['Relative frequency and probability', 'MST-12-S2-09', 'Models and solves problems involving probabilities of multistage events', 'Tree diagrams and two-way tables; expected value; multistage experiments'],
  ['The normal distribution', 'MST-12-S2-10', 'Analyses normally distributed datasets using statistical processes', 'z-scores; the 68–95–99.7% rule; comparing scores from different datasets']
]);
add('av11', 'Mathematics Advanced', 'Year 11', 'Year 11', [
  ['Working with functions: algebra', 'MAV-11-01', 'Applies algebraic techniques and the laws of indices and surds to solve problems', 'Index laws and surds; expanding, factorising and algebraic fractions; solving equations'],
  ['Working with functions: functions and relations', 'MAV-11-02', 'Uses functions and relations to model, analyse and solve problems', 'Function notation, domain and range; linear, quadratic, cubic and reciprocal graphs; circles'],
  ['Graph transformations', 'MAV-11-03', 'Analyses and solves problems involving transformations of functions and relations', 'Translations and dilations; reflections; combining transformations of graphs'],
  ['Trigonometry and measure of angles', 'MAV-11-04', 'Applies trigonometry to solve problems involving geometric shapes', 'Sine and cosine rules; bearings; radians, arc length and sector area'],
  ['Trigonometric identities and equations', 'MAV-11-05', 'Uses periodic functions to solve trigonometric equations and prove identities', 'Unit circle and exact values; Pythagorean identities; solving trigonometric equations'],
  ['Introduction to differentiation', 'MAV-11-06', 'Interprets the derivative and differentiates functions to solve problems', 'Gradient as rate of change; first principles; power rule, product, quotient and chain rules'],
  ['Exponential and logarithmic functions: laws', 'MAV-11-07', 'Applies exponential and logarithmic laws to simplify, solve and prove', 'Index and logarithm laws; change of base; solving exponential equations'],
  ['Exponential and logarithmic functions: graphs', 'MAV-11-08', 'Analyses graphs of exponential and logarithmic functions', 'Graphs of exponentials and logarithms; the number e; inverse relationship'],
  ['Probability and data: probability', 'MAV-11-09', 'Solves problems involving probability in a variety of contexts', 'Venn diagrams and two-way tables; conditional probability; independent events'],
  ['Probability and data: data', 'MAV-11-10', 'Displays and analyses datasets using summary statistics and graphs', 'Measures of centre and spread; box plots and histograms; outliers']
]);
add('av12', 'Mathematics Advanced', 'Year 12', 'Year 12', [
  ['Further graph transformations and modelling: trigonometric functions', 'MAV-12-01', 'Uses algebraic and graphical techniques to analyse trigonometric functions', 'Amplitude, period and phase; graphs of sine, cosine and tangent; solving with graphs'],
  ['Further graph transformations and modelling: functions', 'MAV-12-02', 'Models and solves practical problems involving functions and transformations', 'Combining transformations; modelling with functions; solving equations graphically'],
  ['Sequences and series', 'MAV-12-03', 'Uses arithmetic and geometric sequences and series to model and solve problems', 'Arithmetic and geometric sequences; sums of series; limiting sum'],
  ['Differential calculus', 'MAV-12-04', 'Selects and applies differentiation methods to solve problems', 'Derivatives of exponential, logarithmic and trigonometric functions; tangents and normals'],
  ['Integral calculus', 'MAV-12-05', 'Solves problems involving indefinite and definite integrals', 'Anti-derivatives; the definite integral and area; the trapezoidal rule'],
  ['Applications of calculus', 'MAV-12-06', 'Applies calculus to graph functions and solve optimisation, rates and motion problems', 'Stationary points and curve sketching; optimisation; displacement, velocity and acceleration'],
  ['Random variables', 'MAV-12-07', 'Solves problems involving discrete and continuous random variables and the normal distribution', 'Discrete distributions; probability density functions; the normal distribution and z-scores'],
  ['Financial mathematics', 'MAV-12-08', 'Models and solves problems to make informed financial decisions', 'Compound interest and annuities; reducing-balance loans; using series in finance']
]);
add('e111', 'Mathematics Extension 1', 'Year 11', 'Year 11', [
  ['Further work with functions', 'ME1-11-01', 'Solves problems involving inequalities, inverse functions, graphs of related functions and parametric equations', 'Inequalities; inverse functions; reciprocal and absolute value graphs; parametric equations'],
  ['Polynomials', 'ME1-11-02', 'Applies the remainder and factor theorems and sums and products of zeros', 'Polynomial division; remainder and factor theorems; sums and products of roots'],
  ['Further trigonometry', 'ME1-11-03', 'Solves 3D trigonometry problems and uses identities, including compound angles', '3D trigonometry; compound and double angle identities; t-formulas and auxiliary angles'],
  ['Permutations and combinations', 'ME1-11-04', 'Uses permutations and combinations to solve counting, ordering and probability problems', 'Multiplication principle; permutations with restrictions; combinations; pigeonhole principle'],
  ['The binomial theorem', 'ME1-11-05', 'Uses the binomial theorem to solve problems and prove identities', 'Pascal’s triangle; binomial expansion; identities from binomial coefficients']
]);
add('e112', 'Mathematics Extension 1', 'Year 12', 'Year 12', [
  ['Proof by mathematical induction', 'ME1-12-01', 'Uses mathematical induction to prove results involving sums and divisibility', 'Induction for sums; induction for divisibility'],
  ['Introduction to vectors', 'ME1-12-02', 'Operates with 2D and 3D vectors and models motion in two dimensions', 'Vector operations; scalar product and projection; projectile motion'],
  ['Inverse trigonometric functions', 'ME1-12-03', 'Solves problems involving inverse trigonometric functions', 'Domains and ranges; graphs of inverse trigonometric functions; exact values'],
  ['Further calculus skills', 'ME1-12-04', 'Selects and applies differentiation and integration techniques to solve problems', 'Integration by substitution; integrals of sin² and cos²; derivatives and integrals of inverse trig functions'],
  ['Further applications of calculus', 'ME1-12-05', 'Applies calculus to polynomials, rates of change, areas, volumes and differential equations', 'Related rates; volumes of solids of revolution; separable differential equations and slope fields'],
  ['The binomial distribution and the sampling distribution of the mean', 'ME1-12-06', 'Solves problems with binomial distributions, the sampling distribution of the mean and the central limit theorem', 'Bernoulli and binomial distributions; sample means; the central limit theorem']
]);
add('e212', 'Mathematics Extension 2', 'Year 12', 'Year 12', [
  ['The nature of proof', 'ME2-12-01', 'Selects and applies the language, notation and methods of proof', 'Proof notation and negation; proof by contradiction and counterexample; inequalities and further induction'],
  ['Further work with vectors', 'ME2-12-02', 'Uses vectors to model lines and curves and prove geometric results', 'Vectors in three dimensions; vector equations of lines; vector proofs in geometry'],
  ['Introduction to complex numbers', 'ME2-12-05', 'Uses algebraic and geometric representations of complex numbers to prove results and solve problems', 'Arithmetic of complex numbers; modulus-argument and exponential forms; roots and curves on the Argand diagram'],
  ['Further integration', 'ME2-12-04', 'Selects and uses techniques of integration to solve problems', 'Partial fractions; integration by parts; recurrence relations for integrals'],
  ['Applications of calculus to mechanics', 'ME2-12-03', 'Uses mechanics to model and solve practical problems', 'Simple harmonic motion; resisted motion; projectiles with resistance']
]);
})();
