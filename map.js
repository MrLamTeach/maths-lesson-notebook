/* Year > topic > lessons. Each line: content id, then the textbook section(s).
   Years 9 and 10 have two books: Standard / Advanced. - means that book has no section for it. Text after | renames the lesson. */
const YEARS = {
7:[['Whole numbers',`pv.anc 1A
pv.whole 1B
add.whole 1C+1D
mul.small 1E
mul.large 1F|Multiplying larger numbers
div.whole 1G
round.whole 1H
order 1I`],['Factors, primes and patterns',`factors 2A
hcf 2B
divis 2C
primes 2D
index 2E
pfact 2F
squares 2G
patterns 2H
spatial 2I
tables 2J
plane1 2K`],['Fractions, percentages and ratios',`fr.what 3A
fr.equiv 3B
fr.mixed 3C
fr.order 3D
fr.add 3E
fr.sub 3F
fr.mul 3G
fr.div 3H
pc.frac 3I
pc.of 3J
ratio.intro 3K
ratio.solve 3L`],['Algebra',`alg.lang 4A
alg.sub 4B
alg.equiv 4C
alg.like 4D
alg.mul 4E
alg.exp 4F
alg.apply 4G`],['Decimals',`dec.pv 5A
dec.round 5B
dec.add 5C
dec.ten 5D
dec.mul 5E
dec.div 5F
dec.frac 5G
dec.pc 5H
pc.express 5I`],['Negative integers',`int.intro 6A
int.addpos 6B
int.addneg 6C
int.mul 6D
int.order 6E
int.sub 6F
plane4 6G`],['Angles and shapes',`ang.intro 7A
ang.adj 7B
ang.par 7C
ang.solve 7D
tri.class 7E
quad.class 7F
tri.sum 7G
symmetry 7H
t.refrot 7I
t.trans 7J
solids 7K
nets 7L`],['Statistics and probability',`data.class 8A
data.summ 8B
data.col 8C
data.line 8D
data.stem 8E
data.sector 8F
pr.desc 8G
pr.theo 8H
pr.exp 8I`],['Equations',`eq.intro 9A
eq.insp 9B
eq.equiv 9C
eq.two 9D
eq.frac 9E
eq.brack 9F
eq.form 9G
eq.word 9H`],['Measurement and time',`len.units 10A
perim 10B
circ 10C
arc 10D
area.rect 10E
area.para 10F
area.tri 10G
area.comp 10H
vol.rect 10I
vol.prism 10J|Volume of triangular prisms
capacity 10K
mass 10L
time.units 11A
time.work 11B
time.zone 11C`]],
8:[['Integers',`add.whole 1A
mul.large 1B
pfact 1C+1D|Number properties and prime factors
int.intro 1E
int.addneg 1F
int.mul 1G
int.order 1H`],['Angles and shapes',`ang.adj 2A
ang.par 2B
tri.sum 2C
quad.sum 2D
poly.sum 2E
euler 2F
coord3d 2G`],['Fractions, decimals and percentages',`fr.equiv 3A
fr.ops 3B
fr.neg 3C
dec.frac 3D
dec.mul 3E|Computation with decimals
dec.recur 3F
dec.pc 3G
pc.both 3H
pc.change 3I
pc.profit 3J
pc.unitary 3K`],['Measurement',`perim 4A
circ 4B
area.comp 4C|Area of rectangles, triangles and composites
area.quad 4D
area.circ 4E
area.sector 4F
sa.prism 4G
capacity 4H
vol.cyl 4I|Volume of prisms and cylinders
time.zone 4J`],['Pythagoras’ theorem',`pyth.intro 4K
pyth.hyp 4L
pyth.short 4M`],['Algebra and index laws',`alg.lang 5A
alg.sub 5B
alg.like 5C
alg.mul 5D
af.addnum 5E
af.mul 5F
alg.expneg 5G
alg.fact 5H
alg.apply 5I
ind.law 5J
ind.zero 5K`],['Ratios and rates',`ratio.intro 6A
ratio.divide 6B
scale 6C
rate.intro 6D
rate.solve 6E
speed 6F
ratio.unit 6G`],['Equations and inequalities',`eq.two 7A
eq.equiv 7B
eq.frac 7C
eq.both 7D
eq.brack 7E
eq.sq 7F
eq.form 7G
eq.word 7H
ineq.intro 7I
ineq.solve 7J`],['Statistics and probability',`data.tables 8A
freq 8B
hist 8C
data.summ 8D
spread 8E
sampling 8F
pr.theo 8G
pr.two 8H
pr.tree 8I
pr.venn 8J
pr.exp 8K`],['Linear relationships',`plane4 9A
lin.graph 9B
lin.rule 9C
lin.solve 9D
lin.ineq 9E
lin.int 9F
lin.grad 9G
lin.form 9H
lin.model 9I
nonlin 9J`],['Transformations and congruence',`t.refl 10A
t.trans 10B
t.rot 10C
cong.fig 10D
cong.tri 10E
tess 10F
cong.quad 10G
sim.fig 10H
sim.tri 10I`]],
9:[['Number review',`int.addneg 1A/1A
int.mul 1B/1A
sigfig 1C/1B
rational 1D/1C
fr.add 1E/1D|Adding and subtracting fractions
fr.ops 1F/1D|Multiplying and dividing fractions
ratio.divide 1G/1E
rate.solve 1H/1E
ratio.unit -/1E`],['Financial mathematics',`dec.pc 2A/1F
pc.both 2B/1F
pc.change 2C/1G
pc.profit 2D/1H
income 2E/1I
tax 2F/1J
simp 2G/1K
simp.app 2H/1K
comp -/1L
compf -/1M`],['Expressions and equations',`alg.sub 3A/2A|Algebraic expressions and substitution
alg.like 3B/2B
alg.mul 3C/2B
alg.expneg 3D/2C
eq.two 3E/2D
eq.frac 3F/2D
eq.brack 3G/2E
eq.both 3H/2E
eq.word 3I/2F
ineq.solve -/2G
eq.form 3J/2H
sim.sub -/2I
sim.elim -/2J
sim.word -/2K
eq.sq -/2L`],['Pythagoras and trigonometry',`pyth.intro 4A/3A
pyth.hyp 4B/3A
pyth.short 4C/3B
pyth.app 4D/3C
pyth.3d -/3D
trig.ratio 4E/3E
trig.side 4F/3F
trig.den 4G/3G
trig.ang 4H/3H
trig.app 4I/3I
bearing -/3J`],['Linear relationships',`lin.graph 5A/4A
lin.int 5B+5C/4B
lin.special 5D/4C
lin.grad 5E/4D
lin.direct 5F/4E
lin.form 5G/4F
lin.eqn 5H/4G
lin.mid 5I/4H
lin.par -/4I
lin.model 5J/4J
sim.graph -/4K`],['Measurement',`perim 6A/5A
arc 6B/5B
area.quad 6C/5C|Area of triangles and quadrilaterals
area.circ 6D/5C
area.compc 6E/5D
sa.prism 6F/5E
sa.cyl 6G/5F
vol.prism 6H/5G
vol.cyl 6I/5H`],['Indices and surds',`index 7A/6A
ind.law 7B/6B
ind.zero 7C/6C
ind.dist 7D/6D
ind.neg 7E/6E
sci 7F/6F
sci.sf 7G/6G
ind.fr -/6H
surd.mul -/6I|Simple operations with surds`],['Geometry and similarity',`tri.sum 8A/7A
ang.par 8B/7B
quad.sum 8C/7C
poly.sum 8D/7C
cong.tri -/7D
cong.proof -/7E
sim.fig 8E/7F
sim.tri 8F/7G
sim.proof -/7H`],['Quadratic expressions and algebraic fractions',`exp.bin 9A+9B/8A
exp.sq 9C/8B
exp.dots 9D/8B
alg.fact 9E/8C
fac.dots -/8D
fac.group -/8E
fac.monic -/8F
fac.non -/8G
af.mul 9F/8H
af.addnum 9G/8I
af.hard -/8J
eq.af -/8K`],['Quadratic equations and parabolas',`quad.npl -/10A
quad.c0 -/10B
quad.fac -/10C
quad.word -/10D
par.intro -/10E
par.dil -/10F
par.trans -/10G
par.int -/10H`],['Probability',`pr.theo 10A/9A
pr.venn 10B/9B
pr.set -/9C
pr.two 10C/9D
pr.tree 10D/9E
pr.exp 10E/9F`],['Data analysis',`sampling -/9G
data.summ 10F/9H
data.tables 10G/-
data.stem 10H/9I
hist 10I/9J
iqr -/9K|Range, quartiles and interquartile range
box -/9L`]],
10:[['Financial mathematics',`pc.both 1A/-
pc.change 1B/-
income 1C/-
tax 1D/-
budget 1E/-
simp 1F/-
comp 1G/-
loans 1H/-
sheets 1I/-`],['Measurement',`len.units 2A/-
accuracy 2B/4H
perim 2C/4E
arc 2D/4E
area.quad 2E/4G
area.sector 2F/4G|Area of circles and sectors
sa.prism 2G/4I
sa.cyl 2H/4I
vol.cyl 2I/4K|Volume of prisms and cylinders
vol.comp 2J/4K
sa.cone 2K/4J
vol.cone 2L/4L
sphere 2M/4M`],['Algebra and algebraic fractions',`alg.sub 3A/1A|Algebraic expressions and substitution
alg.like 3B/1A|Simplifying algebraic expressions
alg.expneg 3C/5A
exp.bin 3D/5A
alg.fact 3E/5B
fac.dots -/5B
af.mul 3F/5C
af.addnum 3G/1A`],['Indices and surds',`ind.law 3H/3A
ind.zero 3I/3A
ind.dist 3I/3A|Powers of products and fractions
ind.neg 3J/3B
sci.sf 3K/3C
ind.fr -/3D
surd.irr -/4A
surd.add -/4B
surd.mul -/4C
surd.rat -/4D`],['Equations',`eq.two 9A/1B
eq.brack 9B/1B|Equations with brackets and fractions
eq.both 9B/1B
eq.af -/1D
ineq.solve -/1C
eq.sq 9C/-
eq.form 9D/-
sim.graph 9E/-
sim.sub 9F/1I
sim.elim 9G/1J
sim.word -/1K`],['Linear relationships and variation',`lin.interp 6A/-
dist.time 6B/-
lin.graph 6C/1E
lin.grad 6D/1E
lin.rate 6E/-
lin.form 6F/1E
lin.eqn -/1F
lin.midf -/1G
lin.par 6G/1H
lin.int 6H/1E
lin.model 6I/-
region -/1L
lin.direct 6J/7J
var.inv 6K/7J`],['Factorising and quadratic equations',`fac.monic -/5D
fac.non -/5E
fac.cs -/5F
quad.fac -/5G
quad.word -/5H
quad.cs -/5I
quad.form -/5J`],['Parabolas and rates of change',`par.intro 6L/7A
par.trans -/7B
par.int -/7C
par.cs -/7D
par.disc -/7E
par.app -/7F
par.line -/7G
rate.var -/7H
rate.avg -/7I`],['Exponentials and logarithms',`exp.graph 6M/3F
exp.growth 6N/3G
exp.eq -/3E
log.intro -/3H
log.scale -/3I
log.laws -/3J
log.solve -/3K`],['Geometry and similarity',`ang.par 7A/2A
tri.sum 7B/2A
quad.sum 7C/2A
poly.sum 7D/2A
cong.tri -/2B
cong.quad -/2C
sim.fig 7E/2D
sim.tri 7F/-
sim.proof -/2E`],['Circle geometry',`circ.chord -/2F
circ.ang -/2G
circ.cyc -/2H
circ.tan -/2I
circ.sec -/2J`],['Networks',`net.intro 7G/-
net.plan 7H/-
net.euler 7I/-
net.short 7J/-`],['Pythagoras and trigonometry',`pyth.hyp 8A/4F
pyth.short 8B/4F
pyth.3d 8C/4F
trig.ratio 8D/6A
trig.side 8E/6A
trig.den 8F/6A
trig.ang 8G/6B
trig.app 8H/6C
bearing 8I/6D
trig.3d 8J/6E
sine 8K/6F
cosine 8L/6G
arearule 8M/6H
unit -/6I
trig.graph -/6J
trig.eq -/6K`],['Probability',`pr.theo 4A/8A
pr.venn 4B/8B
pr.twoway 4C/9C
pr.mutex -/8C
pr.cond -/8D
pr.two 4D/8E
pr.tree 4E/8F
pr.ind 4F/8G`],['Statistics',`sampling 5A/9A
hist 5B/9B
data.stem 5C/9B
data.summ 5D/9D
iqr 5E/9D
box 5F/9E
sd 5G/9F
timeseries 5H/9G
scatter 5I/9H
lobf 5J/9I
regress -/9J`],['Functions, polynomials and graphs',`fn -/10A
poly.intro -/10B
poly.exp -/10C
poly.div -/10D
poly.thm -/10E
poly.fac -/10F
cubic -/10G
poly.graph -/10H
circ.graph -/10I
hyper -/10J
transf -/10K`]]};
const BOOKS = {7:['y7'],8:['y8'],9:['y9s','y9a'],10:['y10s','y10a']};
const BOOKNAME = {y7:'Year 7',y8:'Year 8',y9s:'Year 9 Standard',y9a:'Year 9 Advanced',y10s:'Year 10 Standard',y10a:'Year 10 Advanced'};
