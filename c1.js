/* Lesson content 1: number, percentages, finance, ratios. Original questions by Lam's Education.
   @id|title|outcome|widget   l = learning to   k = key idea   = formula box   x = worked example, then - step :: why
   t = now you try   1 2 3 = exercise levels (split with |)   m = find the mistake :: fix   e = exit question */
const BANK = [];
BANK.push(String.raw`
@pv.anc|Ancient number systems|MA4-INT-C-01
l read and write numbers in ancient systems and compare them with ours
k Roman numerals use letters: I = 1, V = 5, X = 10, L = 50, C = 100, D = 500, M = 1000
k A smaller letter before a larger one is subtracted: IV = 4, IX = 9
k Most ancient systems had no zero and no place value, so large numbers were slow to write
x Write 247 in Roman numerals
- 247 = 200 + 40 + 7 :: Split by place value
- CC, then XL, then VII :: 40 is 10 less than 50
- 247 = CCXLVII
t Write 94 in Roman numerals :: XCIV
1 Write XXVI as a number :: 26 | Write 8 in Roman numerals :: VIII | Write CX as a number :: 110
2 Write 149 in Roman numerals :: CXLIX | Write MMXXVI as a number :: 2026 | Write 444 in Roman numerals :: CDXLIV
3 Why does our system need fewer symbols than Roman numerals? :: Place value lets the same digit mean different amounts | Which number below 100 uses the most Roman letters? :: 88 (LXXXVIII, 8 letters)
m Sam wrote 49 as IL :: Only I before V or X is allowed, so 49 = XLIX
e Write XLII as a number :: 42
@pv.whole|Place value in whole numbers|MA4-INT-C-01
l use place value to read, write and compare whole numbers
k The value of a digit depends on its place
k Each place is worth 10 times the place to its right
= 5207 = 5 × 1000 + 2 × 100 + 0 × 10 + 7 × 1
x What is the value of the 6 in 46 318?
- The 6 is in the thousands place :: Count places from the right: ones, tens, hundreds, thousands
- Its value is 6 × 1000 = 6000
t What is the value of the 3 in 738 050? :: 30 000
1 Value of the 4 in 2417 :: 400 | Write 3 × 1000 + 5 × 10 + 2 × 1 as a number :: 3052 | Which is larger, 8907 or 8970? :: 8970
2 Write 60 408 in expanded form :: 6 × 10 000 + 4 × 100 + 8 × 1 | Order 5051, 5501, 5105 from smallest :: 5051, 5105, 5501 | What number is 100 more than 39 950? :: 40 050
3 Largest 5-digit number using 3, 0, 8, 1, 6 once each :: 86 310 | How many times larger is the first 7 than the second 7 in 70 072? :: 1000 times
m Mia wrote four thousand and sixty as 4600 :: 60 means 6 tens, so the number is 4060
e Value of the 9 in 19 204 :: 9000
@add.whole|Adding and subtracting whole numbers|MA4-INT-C-01
l add and subtract using mental strategies and algorithms
k Line up digits with the same place value
k Mental strategies: partitioning, compensating, doubling or halving
k Addition can be done in any order. Subtraction cannot.
x Find 503 - 278
- 503 - 280 = 223 :: 280 is easier to subtract than 278
- 223 + 2 = 225 :: We took away 2 too many, so add 2 back
t Find 612 - 395 :: 217
1 46 + 37 :: 83 | 85 - 28 :: 57 | 199 + 64 :: 263
2 1307 + 896 :: 2203 | 2004 - 758 :: 1246 | 3500 - 1999 :: 1501
3 Two numbers add to 50 and differ by 8. Find them. :: 29 and 21 | A car’s odometer goes from 18 765 to 21 042 km. How far did it travel? :: 2277 km
m Lee found 62 - 38 = 36 by taking 2 from 8 :: You must take 8 from 12 after trading a ten, so 62 - 38 = 24
e Find 701 - 246 :: 455
@mul.small|Multiplying small numbers|MA4-INT-C-01
l use times tables and the distributive law to multiply
k Multiplication can be done in any order: 4 × 7 = 7 × 4
k Break a number into parts to multiply more easily
= 7 × 14 = 7 × 10 + 7 × 4
x Find 6 × 23
- 6 × 23 = 6 × 20 + 6 × 3 :: Split 23 into 20 and 3
- = 120 + 18 = 138
t Find 8 × 34 :: 272
1 7 × 8 :: 56 | 9 × 6 :: 54 | 5 × 13 :: 65
2 7 × 29 :: 203 | 4 × 125 :: 500 | 6 × 48 :: 288
3 Find 99 × 7 without writing a column :: 700 - 7 = 693 | Use 12 × 15 = 180 to find 24 × 15 :: 360
m Ava wrote 5 × 18 = 5 × 10 + 8 = 58 :: Multiply both parts by 5: 50 + 40 = 90
e Find 9 × 17 :: 153
@mul.large|Multiplying and dividing larger numbers|MA4-INT-C-01
l multiply by two-digit numbers and divide with an algorithm
k Multiply by the ones, then by the tens, then add
k When multiplying by a tens digit, write a zero in the ones place first
k Check with an estimate
x Find 37 × 24
- 37 × 4 = 148 :: Multiply by the ones
- 37 × 20 = 740 :: Multiply by the tens
- 148 + 740 = 888 :: Estimate: 40 × 20 = 800, so 888 is sensible
t Find 46 × 32 :: 1472
1 30 × 40 :: 1200 | 23 × 12 :: 276 | 84 ÷ 4 :: 21
2 58 × 47 :: 2726 | 312 × 25 :: 7800 | 936 ÷ 8 :: 117
3 A theatre has 28 rows of 36 seats. Tickets are $15. Find the income from a full house. :: 1008 × $15 = $15 120 | Find the missing number: □ × 18 = 432 :: 24
m Noah found 23 × 14 as 92 + 23 = 115 :: The second row is 23 × 10 = 230, so the answer is 322
e Find 45 × 22 :: 990
@div.whole|Dividing and remainders|MA4-INT-C-01
l divide whole numbers and interpret remainders
k Dividend ÷ divisor = quotient, with a remainder left over
k A remainder is always less than the divisor
k In a problem, decide whether to round up, round down or use the remainder
x Find 259 ÷ 6
- 25 ÷ 6 = 4 remainder 1 :: Bring the 1 down with the 9 to make 19
- 19 ÷ 6 = 3 remainder 1
- 259 ÷ 6 = 43 remainder 1 :: Check: 43 × 6 + 1 = 259
t Find 377 ÷ 5 :: 75 remainder 2
1 63 ÷ 7 :: 9 | 50 ÷ 8 :: 6 remainder 2 | 96 ÷ 3 :: 32
2 487 ÷ 4 :: 121 remainder 3 | 1530 ÷ 6 :: 255 | 725 ÷ 9 :: 80 remainder 5
3 197 students travel in 45-seat buses. How many buses? :: 4 remainder 17, so 5 buses | A number leaves remainder 2 when divided by 5 and by 7. Find the smallest above 2. :: 37
m Eli wrote 612 ÷ 6 = 12 :: 6 ÷ 6 = 1, then 1 ÷ 6 = 0, then 12 ÷ 6 = 2, so the answer is 102
e Find 218 ÷ 7 :: 31 remainder 1
@round.whole|Estimating and rounding|MA4-INT-C-01
l round whole numbers and use rounding to estimate
k Look at the next digit: 5 or more rounds up, 4 or less rounds down
k Leading digit estimation rounds each number to its first digit
= ≈ means “is approximately equal to”
x Estimate 385 × 62 using leading digits
- 385 ≈ 400 and 62 ≈ 60 :: Round each to its first digit
- 400 × 60 = 24 000
t Estimate 719 × 48 :: 700 × 50 = 35 000
1 Round 67 to the nearest 10 :: 70 | Round 842 to the nearest 100 :: 800 | Round 3500 to the nearest 1000 :: 4000
2 Estimate 4123 ÷ 82 :: 4000 ÷ 80 = 50 | Round 9962 to the nearest 100 :: 10 000 | Estimate 198 + 407 + 589 to the nearest 100 :: 1200
3 A number rounds to 350 to the nearest 10. What is the smallest whole number it could be? :: 345 | Is 29 × 41 more or less than 1200? How do you know? :: Less. It is 1189.
m Zoe rounded 749 to the nearest 100 and got 800 :: The next digit is 4, so it rounds down to 700
e Estimate 612 × 29 :: 600 × 30 = 18 000
@order|Order of operations|MA4-INT-C-01
l calculate in the correct order
k Brackets first, then powers
k Then multiply and divide from left to right
k Then add and subtract from left to right
x Find 20 - 3 × (2 + 4)
- 20 - 3 × 6 :: Brackets first
- 20 - 18 :: Multiply before subtracting
- = 2
t Find 18 + 12 ÷ (5 - 3) :: 24
1 3 + 4 × 5 :: 23 | (3 + 4) × 5 :: 35 | 20 - 6 ÷ 2 :: 17
2 48 ÷ 8 × 2 :: 12 | 5 × (9 - 4) - 7 :: 18 | 30 - (4 + 3 × 5) :: 11
3 Put brackets in 6 + 2 × 5 - 1 to make 39 :: (6 + 2) × 5 - 1 | Use 4, 4, 4 and 4 to make 20 :: (4 ÷ 4 + 4) × 4
m Kai found 24 ÷ 4 × 2 = 3 :: Work left to right: 6 × 2 = 12
e Find 7 + 3 × (10 - 8) :: 13
@factors|Factors and multiples|MA4-INT-C-01
l find factors and multiples of whole numbers
k A factor divides exactly into a number
k A multiple is found by multiplying by a whole number
k List factors in pairs so you do not miss any
x List the factors of 36
- 1 × 36, 2 × 18, 3 × 12, 4 × 9, 6 × 6 :: Work up from 1 until the pairs repeat
- 1, 2, 3, 4, 6, 9, 12, 18, 36
t List the factors of 28 :: 1, 2, 4, 7, 14, 28
1 First five multiples of 6 :: 6, 12, 18, 24, 30 | Factors of 15 :: 1, 3, 5, 15 | Is 7 a factor of 42? :: Yes, 7 × 6 = 42
2 Factors of 48 :: 1, 2, 3, 4, 6, 8, 12, 16, 24, 48 | Multiples of 9 between 50 and 80 :: 54, 63, 72 | A factor of 30 that is also a multiple of 6, other than 30 :: 6
3 Which numbers have an odd number of factors? :: Square numbers | Find the smallest number with exactly 6 factors :: 12
m Ben listed the factors of 20 as 1, 2, 10, 20 :: The pair 4 × 5 is missing
e List the factors of 18 :: 1, 2, 3, 6, 9, 18
@hcf|Highest common factor and lowest common multiple|MA4-INT-C-01
l find the HCF and LCM of two numbers
k HCF: the largest factor two numbers share
k LCM: the smallest multiple two numbers share
k If two numbers share no factor but 1, the LCM is their product
x Find the HCF and LCM of 12 and 18
- Factors of 12: 1, 2, 3, 4, 6, 12. Factors of 18: 1, 2, 3, 6, 9, 18 :: The largest in both lists is 6
- HCF = 6
- Multiples of 18: 18, 36, ... and 36 is a multiple of 12 :: Test multiples of the larger number
- LCM = 36
t Find the HCF and LCM of 15 and 20 :: HCF 5, LCM 60
1 HCF of 8 and 12 :: 4 | LCM of 4 and 6 :: 12 | LCM of 3 and 5 :: 15
2 HCF of 42 and 56 :: 14 | LCM of 12 and 15 :: 60 | HCF of 24, 36 and 60 :: 12
3 Two lights flash every 8 s and 14 s. They flash together now. When next? :: 56 s | Two numbers have HCF 4 and LCM 48. One is 12. Find the other. :: 16
m Ruby said the LCM of 6 and 8 is 48 :: 24 is smaller and is a multiple of both
e HCF and LCM of 10 and 25 :: HCF 5, LCM 50
@divis|Divisibility tests|MA4-INT-C-01
l test whether a number divides exactly without dividing
k By 2: last digit even. By 5: last digit 0 or 5. By 10: last digit 0.
k By 3: digit sum divides by 3. By 9: digit sum divides by 9.
k By 4: last two digits divide by 4. By 6: passes 2 and 3.
x Is 4128 divisible by 6?
- The last digit is 8, so it divides by 2 :: Test 2 first
- 4 + 1 + 2 + 8 = 15, so it divides by 3 :: Then test 3
- Yes, it divides by 6
t Is 2346 divisible by 9? :: No, the digit sum is 15
1 Is 735 divisible by 5? :: Yes | Is 412 divisible by 3? :: No, the digit sum is 7 | Is 1116 divisible by 4? :: Yes, 16 divides by 4
2 Is 5472 divisible by 9? :: Yes, the digit sum is 18 | Is 3014 divisible by 6? :: No, the digit sum is 8 | Which of 2, 3, 4, 5 divide 540? :: All of them
3 Find the digit □ so that 37□2 divides by 9 :: 6 | Smallest 4-digit number divisible by 2, 3 and 5 :: 1020
m Tom said 316 divides by 6 because it is even :: The digit sum is 10, so it does not divide by 3
e Is 861 divisible by 3? :: Yes, the digit sum is 15
@primes|Prime and composite numbers|MA4-INT-C-01
l identify prime and composite numbers
k A prime number has exactly two factors: 1 and itself
k A composite number has more than two factors
k 1 is neither prime nor composite, and 2 is the only even prime
x Is 91 prime?
- Test 2, 3, 5, 7 :: Only test primes up to √91, which is less than 10
- 91 = 7 × 13
- 91 is composite
t Is 97 prime? :: Yes. 2, 3, 5 and 7 do not divide it.
1 List the primes below 20 :: 2, 3, 5, 7, 11, 13, 17, 19 | Is 27 prime? :: No, 3 × 9 | Is 31 prime? :: Yes
2 Prime factors of 30 :: 2, 3, 5 | Is 119 prime? :: No, 7 × 17 | List the primes between 40 and 60 :: 41, 43, 47, 53, 59
3 Write 36 as a sum of two primes in two ways :: For example 5 + 31 and 7 + 29 | Why is 2 the only even prime? :: Every other even number also has 2 as a factor
m Jade said 1 is prime :: 1 has only one factor, so it is not prime
e Is 51 prime? :: No, 3 × 17
@index|Index notation|MA4-IND-C-01
l write and evaluate numbers in index form
k The base is the number being multiplied. The index tells how many times it appears.
= 5^4 = 5 × 5 × 5 × 5
k Powers come after brackets but before multiplying
x Evaluate 2^3 × 5^2
- 2^3 = 2 × 2 × 2 = 8 :: Not 2 × 3
- 5^2 = 5 × 5 = 25
- 8 × 25 = 200
t Evaluate 3^3 - 4^2 :: 11
1 Write 7 × 7 × 7 in index form :: 7^3 | Evaluate 2^4 :: 16 | Evaluate 10^3 :: 1000
2 Write 2 × 2 × 5 × 5 × 5 in index form :: 2^2 × 5^3 | Evaluate (6 - 2)^3 :: 64 | Simplify a × a × b × a :: a^3b
3 Which is larger, 2^6 or 6^2? :: 2^6 = 64 | What is the last digit of 3^{10}? :: 9, since the pattern is 3, 9, 7, 1
m Liam wrote 4^3 = 12 :: 4^3 = 4 × 4 × 4 = 64
e Evaluate 2 × 3^2 :: 18
@pfact|Prime factor decomposition|MA4-IND-C-01
l write a number as a product of prime factors
k Every composite number is a product of primes in exactly one way
k Use a factor tree and stop each branch at a prime
k Write the answer in index form
x Write 72 as a product of prime factors
- 72 = 8 × 9 :: Any factor pair works
- 8 = 2 × 2 × 2 and 9 = 3 × 3 :: Continue until all are prime
- 72 = 2^3 × 3^2
t Write 60 as a product of prime factors :: 2^2 × 3 × 5
1 Prime factorise 18 :: 2 × 3^2 | Prime factorise 20 :: 2^2 × 5 | Prime factorise 42 :: 2 × 3 × 7
2 Prime factorise 144 :: 2^4 × 3^2 | Prime factorise 350 :: 2 × 5^2 × 7 | Use prime factors to find the HCF of 72 and 60 :: 2^2 × 3 = 12
3 What must 2^3 × 3 be multiplied by to make a square number? :: 2 × 3 = 6 | Use prime factors to find the LCM of 24 and 90 :: 2^3 × 3^2 × 5 = 360
m Ella wrote 36 = 4 × 9 as prime factors :: 4 and 9 are not prime: 36 = 2^2 × 3^2
e Prime factorise 90 :: 2 × 3^2 × 5
@squares|Squares and square roots|MA4-IND-C-01
l find squares, square roots, cubes and cube roots
k Squaring multiplies a number by itself. A square root undoes it.
= 8^2 = 64, so √64 = 8
k Cubes and cube roots work the same way: 4^3 = 64, so ∛64 = 4
x Between which two whole numbers is √30?
- 5^2 = 25 and 6^2 = 36 :: Find the squares on each side of 30
- √30 is between 5 and 6
t Between which two whole numbers is √70? :: 8 and 9
1 9^2 :: 81 | √49 :: 7 | 3^3 :: 27
2 √(9 + 16) :: 5 | ∛125 :: 5 | √144 - 2^3 :: 4
3 Does √9 + √16 equal √25? :: No. 3 + 4 = 7, but √25 = 5. | Find a number that is both square and cube, above 1 :: 64
m Omar said √16 = 8 :: 8 is half of 16. 4 × 4 = 16, so √16 = 4
e Find √121 :: 11
@patterns|Number patterns|MA4-LIN-C-01
l continue and describe number patterns
k A sequence is an ordered list. Each number is a term.
k Some patterns add or subtract the same amount each time
k Some patterns multiply or divide by the same amount each time
x Find the next three terms: 5, 12, 19, 26, ...
- 12 - 5 = 7 and 19 - 12 = 7 :: Check the difference between terms
- Add 7 each time: 33, 40, 47
t Find the next three terms: 3, 6, 12, 24, ... :: 48, 96, 192
1 Next two: 4, 9, 14, 19 :: 24, 29 | Next two: 50, 44, 38 :: 32, 26 | Next two: 2, 6, 18 :: 54, 162
2 Next two: 160, 80, 40 :: 20, 10 | Missing term: 7, □, 19, 25 :: 13 | Next two: 1, 4, 9, 16 :: 25, 36
3 Next two: 1, 1, 2, 3, 5, 8 :: 13, 21 | Find the 20th term of 3, 7, 11, 15 :: 79
m Ivy said the next term of 2, 4, 8 is 10 :: 4 - 2 = 2 but 8 - 4 = 4, so it is doubling: 16
e Next two terms: 81, 27, 9 :: 3, 1
@spatial|Spatial patterns|MA4-LIN-C-01
l describe a growing shape pattern with a rule
k Count the pieces in each shape and put them in a table
k The amount added each time is the multiplier in the rule
k Find the extra pieces needed at the start
x A row of 1, 2, 3 joined squares uses 4, 7, 10 matchsticks. Find a rule.
- It goes up by 3 each time :: Each new square shares a side
- 3 × 1 + 1 = 4 :: Multiply by 3, then see what is left over
- Matchsticks = 3 × squares + 1
t A row of 1, 2, 3 joined triangles uses 3, 5, 7 matchsticks. Find a rule. :: Matchsticks = 2 × triangles + 1
1 How many matchsticks for 5 joined squares? :: 16 | Separate squares use 4, 8, 12 matchsticks. Find a rule. :: 4 × squares | How many for 6 joined triangles? :: 13
2 How many joined squares can you make with 31 matchsticks? :: 10 | A pattern has 6, 11, 16 pieces. Find the rule. :: 5 × shape number + 1 | Pieces in shape 20 of that pattern :: 101
3 Square tables seat 4. Pushed in a row, 2 tables seat 6 and 3 seat 8. Find a rule. :: Seats = 2 × tables + 2 | How many tables seat 50 people? :: 24
m Leo said 10 joined squares need 40 matchsticks :: Joined squares share sides: 3 × 10 + 1 = 31
e A pattern has 5, 8, 11 dots. Find the rule. :: 3 × shape number + 2
@tables|Tables and rules|MA4-LIN-C-01
l find and use a rule linking two quantities
k A rule turns an input into an output
k If the output goes up by a steady amount, that amount multiplies the input
k Test the rule on every pair in the table
x Inputs 1, 2, 3, 4 give outputs 5, 9, 13, 17. Find the rule.
- Outputs go up by 4 :: So the rule starts 4 × input
- 4 × 1 = 4, and we need 5 :: Add 1
- output = 4 × input + 1 :: Check: 4 × 3 + 1 = 13
t Inputs 1, 2, 3 give outputs 1, 4, 7. Find the rule. :: output = 3 × input - 2
1 output = input + 6. Find the output for 9 :: 15 | output = 5 × input. Find the output for 7 :: 35 | Inputs 1, 2, 3 give 8, 9, 10. Find the rule. :: output = input + 7
2 output = 3 × input - 4. Find the output for 10 :: 26 | Inputs 2, 3, 4 give 5, 7, 9. Find the rule. :: output = 2 × input + 1 | For that rule, which input gives 31? :: 15
3 Inputs 1, 2, 3, 4 give 2, 5, 10, 17. Find the rule. :: output = input × input + 1 | Inputs 0, 5, 10 give 3, 13, 23. Find the rule. :: output = 2 × input + 3
m Amy saw input 2, output 6 and wrote output = input + 4 for 2→6, 3→9 :: 3 + 4 is not 9. The rule is output = 3 × input.
e Inputs 1, 2, 3 give 7, 12, 17. Find the rule. :: output = 5 × input + 2
`, String.raw`
@fr.what|What are fractions?|MA4-FRC-C-01|frac
l describe parts of a whole and place fractions on a number line
k The denominator tells how many equal parts. The numerator tells how many we have.
k Proper fractions are less than 1. Improper fractions are 1 or more.
k Whole numbers can be fractions: 3 = {3/1}
x Where is {7/4} on a number line?
- Split each whole into 4 equal parts :: The denominator is 4
- Count 7 parts from 0 :: The numerator is 7
- {7/4} is three quarters of the way from 1 to 2
t Between which whole numbers is {11/3}? :: 3 and 4
1 What fraction is 3 out of 8 slices? :: {3/8} | Is {9/5} proper or improper? :: Improper | Write 5 as a fraction with denominator 1 :: {5/1}
2 What fraction of an hour is 20 minutes? :: {1/3} | Between which whole numbers is {17/5}? :: 3 and 4 | What fraction of the letters in BANANA are A? :: {1/2}
3 A shape is cut into 4 unequal parts and one is shaded. Is it {1/4}? :: Not certain. The parts must be equal. | How many thirds make 6? :: 18
m Finn said {1/8} is bigger than {1/4} because 8 is bigger than 4 :: More parts means smaller parts, so {1/4} is bigger
e Between which whole numbers is {13/6}? :: 2 and 3
@fr.equiv|Equivalent and simplified fractions|MA4-FRC-C-01|frac
l write equivalent fractions and simplify fractions
k Multiply or divide the top and bottom by the same number
= {2/3} = {2 × 4/3 × 4} = {8/12}
k Simplest form: the top and bottom share no factor except 1
x Simplify {18/24}
- The HCF of 18 and 24 is 6 :: Largest number that divides both
- Divide both by 6
- {18/24} = {3/4}
t Simplify {20/35} :: {4/7}
1 {1/2} = {□/10} :: 5 | Simplify {6/9} :: {2/3} | Simplify {10/50} :: {1/5}
2 {3/7} = {12/□} :: 28 | Simplify {42/56} :: {3/4} | Are {6/15} and {8/20} equivalent? :: Yes, both are {2/5}
3 Find a fraction equal to {3/5} whose numerator and denominator add to 40 :: {15/25} | Simplify {144/180} :: {4/5}
m Gus wrote {3/5} = {5/7} by adding 2 to both :: You must multiply or divide. {3/5} = {6/10}
e Simplify {27/36} :: {3/4}
@fr.mixed|Mixed numerals and improper fractions|MA4-FRC-C-01|frac
l convert between mixed numerals and improper fractions
k A mixed numeral has a whole number and a fraction
k To improper: whole × denominator + numerator
k To mixed: divide, and the remainder is the new numerator
x Write 3{2/5} as an improper fraction
- 3 × 5 = 15 fifths :: Each whole is 5 fifths
- 15 + 2 = 17
- 3{2/5} = {17/5}
t Write {23/4} as a mixed numeral :: 5{3/4}
1 1{1/2} as an improper fraction :: {3/2} | {7/3} as a mixed numeral :: 2{1/3} | 2{3/4} as an improper fraction :: {11/4}
2 {38/7} as a mixed numeral :: 5{3/7} | 6{5/8} as an improper fraction :: {53/8} | {30/9} as a simplified mixed numeral :: 3{1/3}
3 How many quarter pizzas are in 7{1/4} pizzas? :: 29 | Order {19/6}, 3{1/4}, {10/3} from smallest :: {19/6}, 3{1/4}, {10/3}
m Pia wrote 2{3/7} = {23/7} :: 2 × 7 + 3 = 17, so it is {17/7}
e Write 4{2/3} as an improper fraction :: {14/3}
@fr.order|Ordering fractions|MA4-FRC-C-01|frac
l compare and order fractions
k Same denominator: the larger numerator is larger
k Different denominators: change to a common denominator first
k The LCM of the denominators is the easiest one to use
x Which is larger, {3/4} or {5/7}?
- The LCM of 4 and 7 is 28
- {3/4} = {21/28} and {5/7} = {20/28} :: Multiply top and bottom by the same number
- {3/4} is larger
t Which is larger, {2/3} or {5/8}? :: {2/3}
1 Larger: {3/7} or {5/7} :: {5/7} | Larger: {1/3} or {1/5} :: {1/3} | Larger: {1/2} or {3/8} :: {1/2}
2 Larger: {4/5} or {7/9} :: {4/5} | Order {1/2}, {2/5}, {3/10} from smallest :: {3/10}, {2/5}, {1/2} | Order {5/6}, {7/12}, {3/4} from smallest :: {7/12}, {3/4}, {5/6}
3 Find a fraction between {1/3} and {1/2} :: For example {5/12} | Without a common denominator, which is larger, {8/9} or {9/10}? :: {9/10}, it is closer to 1
m Nina said {3/8} is larger than {3/5} :: Eighths are smaller than fifths, so {3/5} is larger
e Which is larger, {5/6} or {7/9}? :: {5/6}
@fr.add|Adding fractions|MA4-FRC-C-01|frac
l add fractions with different denominators
k Change to the same denominator, then add the numerators
k Keep the denominator the same
k Simplify, and write improper answers as mixed numerals
x Find {2/3} + {3/4}
- {8/12} + {9/12} :: The LCM of 3 and 4 is 12
- = {17/12}
- = 1{5/12}
t Find {1/2} + {2/5} :: {9/10}
1 {1/5} + {3/5} :: {4/5} | {1/2} + {1/4} :: {3/4} | {3/8} + {1/8} :: {1/2}
2 {5/6} + {3/4} :: 1{7/12} | 1{1/2} + 2{1/3} :: 3{5/6} | {2/9} + {1/6} :: {7/18}
3 2{3/4} + 1{5/6} :: 4{7/12} | A tank is {1/3} full. After adding {2/5} of a tank, how full is it? :: {11/15}
m Raj wrote {1/2} + {1/3} = {2/5} :: Use sixths: {3/6} + {2/6} = {5/6}
e Find {3/5} + {1/4} :: {17/20}
@fr.sub|Subtracting fractions|MA4-FRC-C-01|frac
l subtract fractions and mixed numerals
k Change to the same denominator, then subtract the numerators
k For mixed numerals, change to improper fractions or trade a whole
x Find 3{1/4} - 1{2/3}
- {13/4} - {5/3} :: Change to improper fractions
- {39/12} - {20/12} = {19/12} :: Common denominator 12
- = 1{7/12}
t Find 2{1/2} - {3/4} :: 1{3/4}
1 {5/7} - {2/7} :: {3/7} | {3/4} - {1/2} :: {1/4} | 1 - {3/8} :: {5/8}
2 {5/6} - {3/8} :: {11/24} | 4{2/3} - 1{1/6} :: 3{1/2} | 5 - 2{3/5} :: 2{2/5}
3 A 3 m rope has 1{2/5} m and {3/4} m cut off. What is left? :: {17/20} m | Find the missing number: □ - {1/3} = {1/4} :: {7/12}
m Cass wrote 4 - 1{1/3} = 3{1/3} :: 4 - 1 = 3, then 3 - {1/3} = 2{2/3}
e Find {7/8} - {1/3} :: {13/24}
@fr.mul|Multiplying fractions|MA4-FRC-C-01
l multiply fractions and find a fraction of an amount
k Multiply the numerators and multiply the denominators
= {a/b} × {c/d} = {ac/bd}
k Cancel common factors first to keep numbers small
k “Of” means multiply
x Find {3/8} × {4/9}
- Cancel 3 with 9, and 4 with 8 :: Any top with any bottom
- {1/2} × {1/3}
- = {1/6}
t Find {5/6} × {3/10} :: {1/4}
1 {1/2} × {1/3} :: {1/6} | {2/5} × {3/7} :: {6/35} | {3/4} of 20 :: 15
2 {7/12} × {8/21} :: {2/9} | 1{1/2} × {4/5} :: 1{1/5} | 2{1/4} × 1{1/3} :: 3
3 {2/3} of a class play sport and {1/4} of those play netball. What fraction play netball? :: {1/6} | Does multiplying always make a number bigger? :: No. Multiplying by a fraction below 1 makes it smaller.
m Dev wrote {2/5} × {1/5} = {2/5} :: Multiply the denominators too: {2/25}
e Find {4/9} × {3/8} :: {1/6}
@fr.div|Dividing fractions|MA4-FRC-C-01
l divide by a fraction using the reciprocal
k The reciprocal of {a/b} is {b/a}
k To divide by a fraction, multiply by its reciprocal
= {a/b} ÷ {c/d} = {a/b} × {d/c}
x Find {3/5} ÷ {9/10}
- {3/5} × {10/9} :: Flip the second fraction only
- = {1/1} × {2/3} :: Cancel 3 with 9, and 5 with 10
- = {2/3}
t Find {4/7} ÷ {2/3} :: {6/7}
1 Reciprocal of {3/8} :: {8/3} | {1/2} ÷ {1/4} :: 2 | 6 ÷ {1/3} :: 18
2 {5/8} ÷ {15/16} :: {2/3} | 1{1/2} ÷ {3/4} :: 2 | 2{2/5} ÷ 4 :: {3/5}
3 How many {3/4} cup serves are in 6 cups? :: 8 | Explain why 5 ÷ {1/2} is 10, not 2{1/2} :: There are 10 halves in 5 wholes
m Tia wrote {2/3} ÷ {4/5} = {3/2} × {4/5} :: Flip the second fraction, not the first: {2/3} × {5/4} = {5/6}
e Find {3/4} ÷ {3/8} :: 2
@fr.ops|Computation with fractions|MA4-FRC-C-01
l use all four operations with fractions and mixed numerals
k Add or subtract: use a common denominator
k Multiply: cancel, then multiply across. Divide: multiply by the reciprocal.
k Change mixed numerals to improper fractions before multiplying or dividing
x Find 2{1/3} ÷ 1{1/6}
- {7/3} ÷ {7/6} :: Change to improper fractions
- {7/3} × {6/7} :: Multiply by the reciprocal
- = 2
t Find 1{3/5} × 2{1/2} :: 4
1 {2/3} + {1/6} :: {5/6} | {3/4} × {2/3} :: {1/2} | {5/6} ÷ {1/3} :: 2{1/2}
2 3{1/2} - 1{4/5} :: 1{7/10} | 2{2/3} × 1{1/8} :: 3 | 4{1/2} ÷ 1{4/5} :: 2{1/2}
3 {1/2} + {1/3} × {3/4} :: {3/4} | A recipe uses 1{3/4} cups of flour. How much for 2{1/2} times the recipe? :: 4{3/8} cups
m Max wrote 1{1/2} × 2{1/2} = 2{1/4} :: Use improper fractions: {3/2} × {5/2} = {15/4} = 3{3/4}
e Find 1{1/4} ÷ {5/8} :: 2
@fr.neg|Operations with negative fractions|MA4-FRC-C-01
l calculate with positive and negative fractions
k Use the same sign rules as for integers
k Same signs multiply or divide to a positive. Different signs give a negative.
k Subtracting a negative is the same as adding
x Find {1/4} - {2/3}
- {3/12} - {8/12} :: Common denominator 12
- = -{5/12} :: 3 - 8 = -5
t Find -{3/5} × {5/9} :: -{1/3}
1 {1/5} - {4/5} :: -{3/5} | -{1/2} + {1/4} :: -{1/4} | -{1/2} × {1/3} :: -{1/6}
2 -{2/3} - {1/4} :: -{11/12} | -{3/4} ÷ (-{3/8}) :: 2 | {1/6} - (-{1/3}) :: {1/2}
3 -1{1/2} × 1{1/3} + {1/2} :: -1{1/2} | Place -{2/3}, -{3/4}, -{1/2} in order from smallest :: -{3/4}, -{2/3}, -{1/2}
m Uma wrote -{1/3} - {1/3} = 0 :: Both are subtracted: -{2/3}
e Find {1/2} - {5/6} :: -{1/3}
@rational|Rational and irrational numbers|MA4-FRC-C-01
l identify rational and irrational numbers
k A rational number can be written as a fraction of integers
k Its decimal either stops or repeats
k An irrational number has a decimal that never stops and never repeats, such as √2 and π
x Is √20 rational or irrational?
- 4^2 = 16 and 5^2 = 25 :: 20 is not a square number
- √20 = 4.4721... :: The decimal does not repeat
- √20 is irrational
t Is √81 rational or irrational? :: Rational, √81 = 9
1 Is 0.75 rational? :: Yes, {3/4} | Is π rational? :: No | Is -6 rational? :: Yes, -{6/1}
2 Write {5/8} as a decimal :: 0.625 | Write {4/9} as a decimal :: 0.444... (recurring) | Order √10, 3.1, {19/6} from smallest :: 3.1, √10, {19/6}
3 Is {22/7} equal to π? :: No. It is rational and only close to π. | Find an irrational number between 5 and 6 :: For example √30
m Hugo said 0.333... is irrational because it never stops :: It repeats, so it is rational: {1/3}
e Is √50 rational or irrational? :: Irrational
@dec.pv|Decimal place value and ordering|MA4-FRC-C-01
l use place value to compare decimals
k Places after the point are tenths, hundredths, thousandths
= 4.382 = 4 + {3/10} + {8/100} + {2/1000}
k To compare, add zeros so each has the same number of places
x Which is larger, 0.7 or 0.65?
- 0.70 and 0.65 :: Add a zero to 0.7
- 70 hundredths is more than 65 hundredths
- 0.7 is larger
t Order 1.09, 1.9, 1.19 from smallest :: 1.09, 1.19, 1.9
1 Value of the 5 in 3.257 :: {5/100} | Larger: 0.4 or 0.39 :: 0.4 | Write {7/10} as a decimal :: 0.7
2 Order 2.03, 2.3, 2.003 from smallest :: 2.003, 2.03, 2.3 | Write 6 + {3/100} as a decimal :: 6.03 | Number halfway between 0.4 and 0.5 :: 0.45
3 Write a number between 3.14 and 3.15 :: For example 3.145 | Largest number below 1 using 0, 2, 5, 9 once each :: 0.952
m Bea said 0.125 is larger than 0.3 because 125 is larger than 3 :: 0.300 has 300 thousandths, so 0.3 is larger
e Order 0.5, 0.45, 0.505 from smallest :: 0.45, 0.5, 0.505
@dec.round|Rounding decimals|MA4-FRC-C-01
l round decimals to a given number of places
k Find the last place you want to keep
k Look at the next digit only: 5 or more rounds up
k Keep zeros that show the required accuracy
x Round 4.6973 to 2 decimal places
- Keep 4.69 and look at the next digit :: We want 2 places
- The next digit is 7, so 4.69 rounds up to 4.70
- 4.70 :: The last zero must stay
t Round 12.3456 to 1 decimal place :: 12.3
1 3.47 to 1 decimal place :: 3.5 | 8.921 to 2 decimal places :: 8.92 | 6.5 to the nearest whole :: 7
2 0.9962 to 2 decimal places :: 1.00 | 15.0449 to 2 decimal places :: 15.04 | $7.386 to the nearest cent :: $7.39
3 A number rounds to 2.4 to 1 decimal place. Smallest possible value? :: 2.35 | Find 2 ÷ 7 to 3 decimal places :: 0.286
m Sol rounded 2.348 to 1 decimal place by going 2.35 then 2.4 :: Look only at the next digit: 4, so 2.3
e Round 9.876 to 2 decimal places :: 9.88
@dec.add|Adding and subtracting decimals|MA4-FRC-C-01
l add and subtract decimals
k Line up the decimal points
k Fill gaps with zeros
x Find 7.2 - 3.48
- 7.20 - 3.48 :: Add a zero so both have 2 places
- = 3.72
t Find 12.5 + 3.879 :: 16.379
1 2.3 + 4.5 :: 6.8 | 6.8 - 2.5 :: 4.3 | 1.25 + 0.5 :: 1.75
2 14.06 + 3.977 :: 18.037 | 10 - 4.37 :: 5.63 | 8.1 - 2.965 :: 5.135
3 You pay for items costing $4.85 and $12.60 with $20. Find the change. :: $2.55 | Find the missing number: 3.6 + □ = 10.05 :: 6.45
m Kit wrote 3.5 + 0.25 = 0.60 by lining up the right-hand ends :: Line up the points: 3.50 + 0.25 = 3.75
e Find 9.4 - 2.78 :: 6.62
@dec.ten|Multiplying and dividing decimals by powers of 10|MA4-FRC-C-01
l multiply and divide decimals by 10, 100 and 1000
k Multiplying by 10, 100, 1000 moves digits 1, 2, 3 places left, so the number gets bigger
k Dividing moves digits 1, 2, 3 places right, so the number gets smaller
x Find 3.07 × 1000
- Digits move 3 places :: 1000 has 3 zeros
- 3.07 → 3070
t Find 45.6 ÷ 100 :: 0.456
1 2.35 × 10 :: 23.5 | 48 ÷ 10 :: 4.8 | 0.6 × 100 :: 60
2 0.0072 × 1000 :: 7.2 | 5.3 ÷ 1000 :: 0.0053 | 1.08 × 300 :: 324
3 A stack of 500 sheets is 4.8 cm high. How thick is one sheet? :: 0.0096 cm | What single operation undoes × 10 then ÷ 1000? :: × 100
m Lou wrote 4.5 × 100 = 4.500 :: Adding zeros to the end changes nothing. 4.5 × 100 = 450
e Find 0.83 × 1000 :: 830
@dec.mul|Multiplying decimals|MA4-FRC-C-01
l multiply decimals
k Ignore the points and multiply as whole numbers
k Count the decimal places in the question and give the answer the same number
k Estimate to check
x Find 0.6 × 2.34
- 6 × 234 = 1404 :: Ignore the points
- 1 + 2 = 3 decimal places
- 1.404 :: Estimate: a bit more than half of 2.34
t Find 1.2 × 0.45 :: 0.54
1 0.3 × 4 :: 1.2 | 0.2 × 0.7 :: 0.14 | 1.5 × 6 :: 9
2 3.4 × 0.25 :: 0.85 | 0.08 × 0.5 :: 0.04 | 12.1 × 1.3 :: 15.73
3 Petrol costs $1.95 a litre. Find the cost of 42 L. :: $81.90 | Given 36 × 24 = 864, find 0.36 × 2.4 :: 0.864
m Ana wrote 0.3 × 0.2 = 0.6 :: Two decimal places are needed: 0.06
e Find 2.5 × 0.6 :: 1.5
@dec.div|Dividing decimals|MA4-FRC-C-01
l divide decimals by whole numbers and decimals
k Dividing by a whole number: keep the points lined up
k Dividing by a decimal: multiply both numbers by 10, 100, ... until the divisor is whole
x Find 4.32 ÷ 0.6
- 43.2 ÷ 6 :: Multiply both by 10
- = 7.2
t Find 1.56 ÷ 0.04 :: 39
1 8.4 ÷ 2 :: 4.2 | 9.6 ÷ 3 :: 3.2 | 2 ÷ 0.5 :: 4
2 7.35 ÷ 5 :: 1.47 | 0.81 ÷ 0.9 :: 0.9 | 6 ÷ 0.12 :: 50
3 How many 0.35 L bottles can be filled from 8.4 L? :: 24 | Given 91 ÷ 7 = 13, find 9.1 ÷ 0.07 :: 130
m Vera wrote 3.6 ÷ 0.4 = 0.9 :: Multiply both by 10: 36 ÷ 4 = 9
e Find 5.6 ÷ 0.7 :: 8
@dec.frac|Connecting decimals and fractions|MA4-FRC-C-01
l convert between decimals and fractions
k Decimal to fraction: use place value, then simplify
k Fraction to decimal: make the denominator 10, 100 or 1000, or divide
x Write 0.36 as a fraction in simplest form
- {36/100} :: The last digit is in the hundredths place
- = {9/25} :: Divide both by 4
t Write {7/20} as a decimal :: 0.35
1 0.3 as a fraction :: {3/10} | {1/4} as a decimal :: 0.25 | 0.5 as a fraction :: {1/2}
2 0.125 as a fraction :: {1/8} | {11/25} as a decimal :: 0.44 | 3.08 as a mixed numeral :: 3{2/25}
3 {3/8} as a decimal by dividing :: 0.375 | Which is larger, {5/8} or 0.63? :: 0.63, since {5/8} = 0.625
m Cleo wrote {1/5} = 0.5 :: {1/5} = {2/10} = 0.2
e Write 0.45 as a fraction :: {9/20}
@dec.pc|Converting fractions, decimals and percentages|MA4-FRC-C-01
l convert between fractions, decimals and percentages
k Per cent means out of 100
k Decimal to percentage: multiply by 100. Percentage to decimal: divide by 100.
= {3/4} = 0.75 = 75%
x Write {7/8} as a percentage
- {7/8} × 100 :: Multiply by 100%
- = {700/8} = 87.5
- 87.5%
t Write 6% as a decimal and a fraction :: 0.06 and {3/50}
1 0.42 as a percentage :: 42% | 25% as a fraction :: {1/4} | 80% as a decimal :: 0.8
2 {3/5} as a percentage :: 60% | 12.5% as a fraction :: {1/8} | 1.3 as a percentage :: 130%
3 Order {2/5}, 38%, 0.405 from smallest :: 38%, {2/5}, 0.405 | {1/3} as a percentage :: 33{1/3}%
m Jon wrote 0.7 = 7% :: 0.7 × 100 = 70, so it is 70%
e Write {9/20} as a percentage :: 45%
@dec.recur|Terminating and recurring decimals|MA4-FRC-C-01
l recognise and write terminating and recurring decimals
k Terminating decimals stop. Recurring decimals repeat a pattern forever.
k Mark the repeating part with dots or a line above it
k Divide the numerator by the denominator to find the decimal
x Write {5/11} as a decimal
- 5 ÷ 11 = 0.4545... :: Divide until a remainder repeats
- The digits 45 repeat
- {5/11} = 0.4545... (45 recurring)
t Write {5/6} as a decimal :: 0.8333... (3 recurring)
1 {1/3} as a decimal :: 0.333... | Does {3/8} terminate? :: Yes, 0.375 | Round 0.666... to 2 decimal places :: 0.67
2 {2/9} as a decimal :: 0.222... | {7/12} to 3 decimal places :: 0.583 | {4/15} as a decimal :: 0.2666...
3 Which of {1/6}, {1/8}, {1/20}, {1/7} terminate? :: {1/8} and {1/20} | Which denominators give terminating decimals? :: In simplest form, only prime factors 2 and 5
m Wes wrote {1/3} = 0.3 :: 0.3 = {3/10}. {1/3} = 0.333... forever
e Write {7/9} as a decimal :: 0.777...
@pc.frac|Fractions and percentages|MA4-FRC-C-01
l convert between fractions and percentages
k Per cent means out of 100
= 35% = {35/100} = {7/20}
k Make the denominator 100, or multiply by 100%
x Write {13/25} as a percentage
- {13/25} = {52/100} :: Multiply top and bottom by 4
- = 52%
t Write 48% as a fraction in simplest form :: {12/25}
1 {1/2} as a percentage :: 50% | 10% as a fraction :: {1/10} | {3/10} as a percentage :: 30%
2 {11/20} as a percentage :: 55% | 65% as a fraction :: {13/20} | 140% as a mixed numeral :: 1{2/5}
3 You score 17 out of 20 and 21 out of 25. Which is better? :: {17/20} = 85%, better than 84% | What percentage is {3/8}? :: 37.5%
m Fay wrote {1/4} = 4% :: {1/4} = {25/100} = 25%
e Write {7/10} as a percentage :: 70%
@pc.of|Percentage of a quantity|MA4-FRC-C-01
l find a percentage of an amount
k Write the percentage as a fraction or decimal, then multiply
= 15% of 80 = {15/100} × 80 = 12
k Mental shortcuts: 10% is ÷ 10, 50% is half, 25% is a quarter
x Find 35% of 240
- 10% is 24 and 5% is 12 :: Build from easy percentages
- 3 × 24 + 12 = 84
t Find 12% of 350 :: 42
1 10% of 90 :: 9 | 50% of 64 :: 32 | 25% of 80 :: 20
2 15% of $60 :: $9 | 8% of 250 :: 20 | 120% of 45 :: 54
3 Which is larger, 30% of 70 or 70% of 30? :: They are equal, both 21 | 18% of a 450 g cake is sugar. How much is not sugar? :: 369 g
m Ned found 5% of 60 as 60 ÷ 5 = 12 :: 10% is 6, so 5% is 3
e Find 45% of 200 :: 90
@pc.express|Expressing one quantity as a percentage of another|MA4-FRC-C-01
l write a part of a whole as a fraction, decimal and percentage
k Write the part over the whole, in the same units
= percentage = {part/whole} × 100%
x Write 45 minutes as a percentage of 2 hours
- 2 hours = 120 minutes :: Use the same units
- {45/120} × 100 = 37.5
- 37.5%
t Write 18 as a percentage of 72 :: 25%
1 7 out of 10 as a percentage :: 70% | 12 out of 50 as a percentage :: 24% | 5 out of 20 as a percentage :: 25%
2 36 cm as a percentage of 1.5 m :: 24% | 14 of 35 students walk. What percentage? :: 40% | 250 g as a percentage of 2 kg :: 12.5%
3 A team wins 9 games, loses 4 and draws 2. What percentage did they win? :: 60% | A mark goes from 14/20 to 33/44. Did the percentage rise? :: Yes, from 70% to 75%
m Gia wrote 20 cm out of 1 m as {20/1} :: Use the same units: {20/100} = 20%
e Write 24 out of 40 as a percentage :: 60%
@pc.both|Percentages of quantities and money|MA4-FRC-C-01
l find percentages and use them in money problems
k Find a percentage: change it to a decimal and multiply
k Write as a percentage: part over whole, times 100%
k Find the whole: find 1% first
x 18 of a class of 24 passed a quiz. 5% of the $640 raised by the class goes to fees. Find the pass rate and the fees.
- {18/24} × 100% = 75% :: Part over whole
- 0.05 × 640 = 32 :: 5% = 0.05
- 75% passed, and fees are $32
t Find 7.5% of $80 :: $6
1 20% of $45 :: $9 | 9 out of 36 as a percentage :: 25% | 1% of $700 :: $7
2 12.5% of 96 :: 12 | $36 as a percentage of $240 :: 15% | 15% of an amount is $30. Find the amount. :: $200
3 GST is 10%. An item costs $88 including GST. Find the price before GST. :: $80 | A mark of 42 is 70% of the total. Find the total. :: 60
m Ali found GST by taking 10% off $110 to get $99 :: $110 is 110% of the price, so the price is $110 ÷ 1.1 = $100
e 30% of an amount is $24. Find the amount. :: $80
@pc.change|Percentage increase and decrease|MA4-FRC-C-01
l increase and decrease amounts by a percentage
k Increase by r%: multiply by (100 + r)%
k Decrease by r%: multiply by (100 - r)%
= increase $50 by 20%: 50 × 1.2 = $60
x Decrease $85 by 12%
- 100% - 12% = 88% :: The percentage that is left
- 0.88 × 85 = 74.8
- $74.80
t Increase 320 by 15% :: 368
1 Increase 200 by 10% :: 220 | Decrease 60 by 50% :: 30 | Multiplier for a 5% increase :: 1.05
2 Decrease $150 by 35% :: $97.50 | Increase 48 by 12.5% :: 54 | Decrease 900 by 4% :: 864
3 A $100 price rises 20%, then falls 20%. Final price? :: $96 | A price rises 10% twice. What single increase is that? :: 21%
m Cam increased $40 by 25% and got $10 :: $10 is only the increase. The new amount is $50
e Decrease $70 by 20% :: $56
@pc.profit|Profit, loss and discounts|MA4-FRC-C-01
l calculate percentage change, profit, loss and discount
k Profit = selling price - cost price
= percentage change = {change/original} × 100%
k Always divide by the original amount
x A bike bought for $240 sells for $300. Find the percentage profit.
- 300 - 240 = 60 :: Profit
- {60/240} × 100 = 25 :: Divide by the cost price
- 25% profit
t A $90 jacket sells for $63. Find the percentage discount. :: 30%
1 Cost $20, sold for $28. Profit? :: $8 | Cost $50, sold for $45. Percentage loss? :: 10% | 20% off $35. Sale price? :: $28
2 A price rises from $80 to $92. Percentage increase? :: 15% | 40% off, sale price $54. Original price? :: $90 | A $15 000 car sells for $12 300. Percentage loss? :: 18%
3 Take 20% off, then 10% off. What single discount is this? :: 28% | Which is better on $200: 25% off or $45 off? :: 25% off saves $50
m Jo found the percentage rise from $50 to $60 as {10/60} :: Divide by the original: {10/50} = 20%
e A $40 game sells for $34. Find the percentage discount. :: 15%
@pc.unitary|The unitary method with percentages|MA4-FRC-C-01
l find the whole amount when a percentage is known
k Find 1% (or 10%) first
k Then multiply to find any other percentage
x 35% of a number is 63. Find the number.
- 63 ÷ 35 = 1.8 :: This is 1%
- 1.8 × 100 = 180
- The number is 180
t 8% of an amount is $44. Find the amount. :: $550
1 10% of a number is 7. Find the number. :: 70 | 50% of a number is 23. Find it. :: 46 | 1% of a number is 4. Find it. :: 400
2 15% is $27. Find 100%. :: $180 | 120% is 84. Find 100%. :: 70 | 30% is 24. Find 75%. :: 60
3 After a 20% discount a bag costs $68. Find the original price. :: $85 | After a 5% rise, rent is $420 a week. Find the old rent. :: $400
m Sky said: after 25% off it is $60, so before it was $75 :: $60 is 75% of the price: $60 ÷ 0.75 = $80
e 40% of a number is 18. Find the number. :: 45
`, String.raw`
@ratio.intro|Introducing and simplifying ratios|MA4-RAT-C-01
l write and simplify ratios
k A ratio compares amounts in the same units. Order matters.
k Simplify by dividing every part by the HCF
= 12 : 18 = 2 : 3
x Simplify 40 cm : 1.2 m
- 40 : 120 :: Change to the same units
- = 1 : 3 :: Divide both by 40
t Simplify 24 : 36 :: 2 : 3
1 Simplify 5 : 15 :: 1 : 3 | Simplify 8 : 12 :: 2 : 3 | 3 red and 7 blue counters. Ratio of red to blue? :: 3 : 7
2 Simplify 0.4 : 1.6 :: 1 : 4 | Simplify {1/2} : {3/4} :: 2 : 3 | Simplify 45 minutes : 2 hours :: 3 : 8
3 The ratio of cats to dogs is 2 : 5. What fraction are cats? :: {2/7} | Simplify 12 : 18 : 30 :: 2 : 3 : 5
m Ty simplified 2 m : 50 cm to 1 : 25 :: Use the same units first: 200 : 50 = 4 : 1
e Simplify 21 : 28 :: 3 : 4
@ratio.solve|Solving problems with ratios|MA4-RAT-C-01
l use equivalent ratios to find unknown amounts
k Multiply or divide every part by the same number
k Find the value of one part, then scale up
x Paint is mixed blue to white in the ratio 3 : 5. How much white goes with 12 L of blue?
- 12 ÷ 3 = 4 :: Value of one part
- 5 × 4 = 20
- 20 L of white
t Flour to sugar is 5 : 2. How much sugar goes with 400 g of flour? :: 160 g
1 2 : 3 = 8 : □ :: 12 | 4 : 5 = □ : 20 :: 16 | Boys to girls is 1 : 2. There are 9 boys. How many girls? :: 18
2 Cordial to water is 1 : 6. How much cordial goes with 1.5 L of water? :: 250 mL | 7 : 4 = 35 : □ :: 20 | Ratio 3 : 8, smaller amount 27. Find the total. :: 99
3 The ratio of ages is 2 : 5. The difference is 18 years. Find both ages. :: 12 and 30 | A drink is 1 : 4. Another is 2 : 7. Which is stronger? :: 2 : 7, since {2/9} is more than {1/5}
m Ida solved 2 : 3 = 6 : □ by adding 4 and got 7 :: Multiply by 3 instead: 9
e 5 : 6 = 20 : □ :: 24
@ratio.divide|Dividing a quantity in a ratio|MA4-RAT-C-01
l share an amount in a given ratio
k Add the parts to find the total number of parts
k Divide to find one part, then multiply
k Check that the shares add to the total
x Share $350 in the ratio 3 : 4
- 3 + 4 = 7 parts
- 350 ÷ 7 = 50 :: One part
- $150 and $200 :: 3 × 50 and 4 × 50
t Share 240 g in the ratio 1 : 5 :: 40 g and 200 g
1 Share $30 in the ratio 1 : 2 :: $10 and $20 | Total parts in 4 : 7 :: 11 | Share 20 in the ratio 3 : 2 :: 12 and 8
2 Share $960 in the ratio 5 : 3 :: $600 and $360 | Share 180° in the ratio 2 : 3 : 4 :: 40°, 60°, 80° | Share 2.4 m in the ratio 1 : 7 :: 0.3 m and 2.1 m
3 Ana gets $84 from a 7 : 5 split, and hers is the larger share. Find the total. :: $144 | Two people put in $600 and $900 and win $4000. Share it fairly. :: $1600 and $2400
m Ray shared $40 in the ratio 1 : 4 as $10 and $40 :: There are 5 parts: $8 and $32
e Share $72 in the ratio 5 : 4 :: $40 and $32
@ratio.unit|Best buys and the unitary method|MA4-RAT-C-01
l compare prices and solve problems by finding one unit
k Find the value of one unit, then multiply
k For best buys, compare the price of the same amount
x Which is better value: 750 g for $6.60 or 500 g for $4.50?
- $6.60 ÷ 7.5 = $0.88 per 100 g
- $4.50 ÷ 5 = $0.90 per 100 g
- The 750 g pack is better value
t 6 pens cost $8.40. Find the cost of 11 pens. :: $15.40
1 3 tickets cost $24. Cost of one? :: $8 | 5 apples cost $4. Cost of 8? :: $6.40 | 4 kg for $10. Cost per kg? :: $2.50
2 Better value: 1.25 L for $2.50 or 2 L for $3.80? :: 2 L, at $1.90 a litre | 12 m of fencing costs $306. Cost of 17 m? :: $433.50 | A tap fills 45 L in 6 min. How long for 120 L? :: 16 min
3 8 workers take 6 days. How long do 12 workers take at the same rate? :: 4 days | 3 for the price of 2 on $12 items. What percentage do you save? :: 33{1/3}%
m Meg said $5 for 200 g is better than $10 for 500 g because it is cheaper :: Per 100 g they cost $2.50 and $2.00, so 500 g is better value
e 7 books cost $63. Find the cost of 4. :: $36
@scale|Scale drawings|MA4-RAT-C-01
l use a scale to find real and drawn lengths
= scale ratio = drawing length : actual length
k Drawing to actual: multiply by the scale factor
k Actual to drawing: divide by the scale factor
x A map has scale 1 : 25 000. Two points are 6 cm apart. Find the actual distance.
- 6 × 25 000 = 150 000 cm
- 150 000 cm = 1500 m = 1.5 km :: Divide by 100, then by 1000
t On a 1 : 50 plan, how long is a 4 m wall? :: 8 cm
1 Scale 1 : 100. Actual length of 5 cm? :: 5 m | Scale 1 : 20. Drawing length of 60 cm? :: 3 cm | Write 1 cm = 2 m as a ratio :: 1 : 200
2 Scale 1 : 40 000. 3.5 cm is how many km? :: 1.4 km | 2 cm on a plan is 5 m. Find the scale. :: 1 : 250 | Scale 1 : 72. A model wing is 15 cm. Actual length? :: 10.8 m
3 A 4 mm insect is drawn 6 cm long. Find the scale. :: 15 : 1 | A 1 : 100 plan shows a room 6 cm × 4 cm. Find the real area. :: 24 m^2
m Bo said 3 cm at 1 : 500 is 1500 m :: 3 × 500 = 1500 cm, which is 15 m
e Scale 1 : 200. Find the actual length of 7 cm. :: 14 m
@rate.intro|Introducing rates|MA4-RAT-C-01
l write and simplify rates
k A rate compares quantities with different units, such as km/h or $/kg
k A simplified rate is per one unit
x Simplify $54 for 4 hours of work
- 54 ÷ 4 = 13.5 :: Divide by the second quantity
- $13.50 per hour
t Simplify 210 km in 3 hours :: 70 km/h
1 20 L in 5 min :: 4 L/min | $12 for 3 kg :: $4/kg | 100 words in 2 min :: 50 words/min
2 156 runs in 48 overs :: 3.25 runs/over | 18 mm of rain in 4 h :: 4.5 mm/h | $8.75 for 2.5 kg :: $3.50/kg
3 Change 5 m/s to km/h :: 18 km/h | A leak loses 250 mL every 20 min. Litres per day? :: 18 L/day
m Al wrote 40 km in 5 L as 0.125 km/L :: That is litres per km. 40 ÷ 5 = 8 km/L
e Simplify 96 heartbeats in 1.5 min :: 64 beats/min
@rate.solve|Solving rate problems|MA4-RAT-C-01
l use rates to find unknown amounts
k Multiply the rate by the number of units
k Divide the amount by the rate to find how many units
k Keep the units in your working
x A pump moves 35 L per minute. How long does it take to move 910 L?
- 910 ÷ 35 = 26 :: Amount ÷ rate
- 26 minutes
t A nurse earns $42 per hour. Find the pay for 7.5 hours. :: $315
1 6 km/h for 4 h. Distance? :: 24 km | $3/kg. Cost of 5 kg? :: $15 | 8 L/min. Time for 40 L? :: 5 min
2 A car uses 7.5 L per 100 km. Litres for 360 km? :: 27 L | At 65 words/min, how many words in 12 min? :: 780 | $1.80 per L. Litres for $63? :: 35 L
3 Taps fill a tank in 6 h and 3 h. How long together? :: 2 h | Change 72 km/h to m/s :: 20 m/s
m Lin found the time for 60 L at 12 L/min as 720 min :: Divide: 60 ÷ 12 = 5 min
e A printer does 24 pages/min. Time for 180 pages? :: 7.5 min
@speed|Speed, distance and time|MA4-RAT-C-01
l solve problems with speed, distance and time
= s = {d/t}
= d = s × t
= t = {d/s}
k Match the units: km and hours, or metres and seconds
x Find the average speed for 150 km in 2 h 30 min
- 2 h 30 min = 2.5 h :: 30 min is half an hour
- 150 ÷ 2.5 = 60
- 60 km/h
t How long does it take to travel 190 km at 76 km/h? :: 2.5 h
1 120 km in 2 h. Speed? :: 60 km/h | 50 km/h for 3 h. Distance? :: 150 km | 80 km at 40 km/h. Time? :: 2 h
2 18 km in 45 min. Speed? :: 24 km/h | 12 m/s for 2 min. Distance? :: 1440 m | 270 km at 90 km/h from 9:15 am. Arrival time? :: 12:15 pm
3 60 km at 30 km/h, then 60 km at 60 km/h. Average speed? :: 120 ÷ 3 = 40 km/h | Change 25 m/s to km/h :: 90 km/h
m Ike wrote 1 h 15 min as 1.15 h :: 15 min is {1/4} of an hour, so 1.25 h
e 100 km in 1 h 15 min. Find the speed. :: 80 km/h
@income|Earning an income|MA5-FIN-C-01
l calculate wages, overtime, salaries and commission
k Wage: paid by the hour. Salary: a yearly amount.
k Time and a half is 1.5 × the rate. Double time is 2 × the rate.
k Commission is a percentage of sales. Annual leave loading is 17.5% of 4 weeks’ pay.
x Kim earns $28/h for 38 hours and time and a half for 4 hours. Find the pay.
- 38 × 28 = 1064 :: Normal pay
- 4 × 1.5 × 28 = 168 :: Overtime
- $1232
t A salesperson gets $400 a week plus 3% of sales. Find the pay for $12 000 in sales. :: $760
1 $25/h for 8 h :: $200 | $78 000 a year. Monthly pay? :: $6500 | 5% commission on $3000 :: $150
2 $22/h for 35 h plus 3 h at double time :: $902 | $65 000 a year. Fortnightly pay, 26 fortnights? :: $2500 | 17.5% loading on 4 weeks at $1200 :: $840
3 Pay was $1015 for 35 normal hours and 5 h at time and a half. Find the hourly rate. :: 42.5 hours of pay, so about $23.88 | Retainer $500 plus 2%. Sales needed to earn $900? :: $20 000
m Deb paid 4 h at time and a half as 4 × 28 = $112 plus $1.50 :: Multiply the rate by 1.5: 4 × 42 = $168
e $30/h for 36 h and 2 h at double time :: $1200
@tax|Income tax|MA5-FIN-C-01
l calculate taxable income, tax and net pay from a tax table
= taxable income = gross income - deductions
= net income = gross income - tax
k Tax rates go up in steps. Only the part in each step is taxed at that rate.
k PAYG tax is taken from each pay. A refund or a debt is worked out at the end of the year.
x Practice rates: nothing on the first $18 000, then 20% from $18 000 to $48 000, then 30% above $48 000. Find the tax on $60 000.
- 20% of 30 000 = 6000 :: The part from $18 000 to $48 000
- 30% of 12 000 = 3600 :: The part above $48 000
- $9600
t With the same practice rates, find the tax on $40 000 :: 20% of $22 000 = $4400
1 Gross $52 000, deductions $2000. Taxable income? :: $50 000 | Gross $1100, tax $210. Net pay? :: $890 | 2% levy on $45 000 :: $900
2 Practice rates: tax on $50 000 :: $6600 | Practice rates: tax on $70 000 :: $12 600 | $12 600 tax is due and $13 900 was paid. Refund? :: $1300
3 Practice rates: the tax was $9000. Find the taxable income. :: $58 000 | Does a pay rise into a higher step lower your net pay? :: No. Only the extra part is taxed at the higher rate.
m Roy taxed all of $50 000 at 30% :: Only $2000 is above $48 000: $6000 + $600 = $6600
e Practice rates: find the tax on $30 000 :: $2400
@budget|Using a budget|MA5-FIN-C-01
l plan income and spending with a budget
k Fixed costs stay the same, such as rent. Variable costs change, such as food.
k Change everything to the same time period first
k Savings = income - expenses
x Net pay is $900 a week. Rent is $1820 a month and other costs are $310 a week. Find the weekly savings.
- 1820 × 12 ÷ 52 = 420 :: Monthly to weekly
- 900 - 420 - 310 = 170
- $170 a week
t A $624 yearly bill. How much should be saved each week? :: $12
1 Income $500, expenses $430. Savings? :: $70 | $60 a week for a year :: $3120 | Is rent fixed or variable? :: Fixed
2 $260 a month as a weekly amount :: $60 | 30% of $850 goes to rent. How much? :: $255 | Saving $45 a week, how long for $900? :: 20 weeks
3 Cutting $6 coffees from 5 to 2 a week saves how much a year? :: $936 | Expenses rise 5% from $600 and income stays $680. New savings? :: $50
m Eve changed $400 a month to $100 a week :: 400 × 12 ÷ 52 ≈ $92.31, since a month is more than 4 weeks
e $1300 every 3 months as a weekly amount :: $100
@simp|Simple interest|MA5-FIN-C-01
l calculate simple interest
= I = Prn
k P is the principal, r is the rate per period as a decimal, n is the number of periods
k Simple interest is the same amount every period
k Total = principal + interest
x Find the interest on $4000 at 5% p.a. for 3 years
- r = 0.05 :: 5 ÷ 100
- I = 4000 × 0.05 × 3
- I = $600
t Find the total value of $2500 at 4% p.a. after 2 years :: $2700
1 $1000 at 3% p.a. for 1 year. Interest? :: $30 | $500 at 10% p.a. for 2 years. Interest? :: $100 | Write 6.5% as a decimal :: 0.065
2 $8000 at 4.5% p.a. for 5 years. Interest? :: $1800 | $6000 at 6% p.a. for 8 months. Interest? :: $240 | $3200 at 2.5% p.a. for 4 years. Total? :: $3520
3 $5000 earns $900 in 3 years. Find the rate. :: 6% p.a. | How long does $2000 take to earn $420 at 7% p.a.? :: 3 years
m Van found 4% of $500 for 2 years as 500 × 4 × 2 = $4000 :: Use 0.04: the interest is $40
e $7000 at 3% p.a. for 4 years. Find the interest. :: $840
@simp.app|Applications of simple interest|MA5-FIN-C-01
l solve loan and investment problems with simple interest
k Repayments = (amount borrowed + interest) ÷ number of payments
k Rearrange I = Prn to find P, r or n
x A $3600 loan has simple interest of 8% p.a. for 2 years. Find the monthly repayment.
- I = 3600 × 0.08 × 2 = 576
- 3600 + 576 = 4176 :: Total to repay
- 4176 ÷ 24 = $174
t $1500 is borrowed at 10% p.a. for 1 year. Find the 12 equal repayments. :: $137.50
1 $1200 plus $120 interest, 12 payments. Each payment? :: $110 | Interest on $2000 at 5% for 1 year :: $100 | Deposit of 20% on $900 :: $180
2 A $2500 bike: 10% deposit, the rest at 12% p.a. for 2 years. Total paid? :: $250 + $2250 + $540 = $3040 | $4800 earns $864 in 3 years. Rate? :: 6% p.a. | What principal earns $300 in 2 years at 5% p.a.? :: $3000
3 How long until $1000 doubles at 8% p.a. simple interest? :: 12.5 years | Card A charges 18% p.a. on $500 for 6 months. Interest? :: $45
m Pam found monthly payments by dividing only the loan by 12 :: Add the interest before dividing
e $2400 at 5% p.a. for 1 year, paid monthly. Find each payment. :: $210
@comp|Compound interest and depreciation|MA5-FIN-C-02
l calculate compound interest and depreciation step by step
k Compound interest is paid on the new balance each time
k Growth: multiply by (1 + r) each period
k Depreciation: multiply by (1 - r) each period
x $2000 earns 5% p.a. compounded yearly. Find the balance after 2 years.
- 2000 × 1.05 = 2100 :: After year 1
- 2100 × 1.05 = 2205 :: After year 2
- $2205
t A $20 000 car loses 10% of its value each year. Value after 2 years? :: $16 200
1 Multiplier for 6% growth :: 1.06 | Multiplier for 15% depreciation :: 0.85 | $1000 at 10% compounded for 2 years :: $1210
2 $5000 at 4% p.a. compounded for 3 years :: $5624.32 | A $1500 laptop loses 20% a year. Value after 3 years? :: $768 | Compound interest earned on $3000 at 5% over 2 years :: $307.50
3 How much more does compound earn than simple on $10 000 at 6% for 2 years? :: $1236 - $1200 = $36 | After how many years is a 20% p.a. depreciation below half? :: 4 years (0.8^4 = 0.4096)
m Ash found 10% compound for 2 years as 20% :: 1.1 × 1.1 = 1.21, so it is 21%
e $800 at 5% compounded for 2 years :: $882
@compf|The compound interest formula|MA5-FIN-C-02
l use a formula for compound interest and depreciation
= A = P(1 + r)^n
= S = V_0(1 - r)^n
k r is the rate per period and n is the number of periods
k Monthly compounding: divide the yearly rate by 12 and multiply the years by 12
x Find the value of $6000 at 6% p.a. compounded monthly for 2 years
- r = 0.06 ÷ 12 = 0.005 and n = 24 :: Monthly rate, number of months
- A = 6000 × 1.005^{24}
- A ≈ $6762.96
t $4000 at 3% p.a. compounded yearly for 5 years :: $4637.10
1 $1000 at 5% p.a. for 3 years :: $1157.63 | n for 4 years compounded monthly :: 48 | r for 8% p.a. compounded quarterly :: 0.02
2 $9000 at 4% p.a. compounded quarterly for 3 years :: $10 141.43 | A $30 000 machine loses 12% a year. Value after 4 years? :: $17 990.86 | Interest on $2500 at 6% p.a. yearly for 4 years :: $656.19
3 What principal grows to $10 000 in 5 years at 4% p.a.? :: $8219.27 | Yearly or monthly compounding at 6%: which earns more? :: Monthly
m Sid used n = 2 for 2 years compounded monthly :: There are 24 months, and r is the yearly rate ÷ 12
e $2000 at 4% p.a. compounded yearly for 3 years :: $2249.73
@loans|Investments and loans|MA5-FIN-C-02
l compare loans and investments using balances and total cost
k Reducing balance loan: add the interest, then take off the repayment
k Total paid = repayment × number of payments
k Total interest = total paid - amount borrowed
x A $5000 loan charges 1% per month. Repayments are $450 a month. Find the balance after 2 months.
- 5000 × 1.01 - 450 = 4600 :: Month 1
- 4600 × 1.01 - 450 = 4196 :: Month 2
- $4196
t A $20 000 loan takes 60 payments of $396. Find the total interest. :: $3760
1 Interest on $3000 at 1% a month for one month :: $30 | 24 payments of $110 in total :: $2640 | Balance after $2000 + 2% - $140 :: $1900
2 $8000 at 0.5% a month, paying $300. Balance after 1 month? :: $7740 | Balance after 2 months? :: $7478.70 | $350 000 loan, 360 payments of $2100. Total interest? :: $406 000
3 Why does the interest part of each repayment get smaller? :: It is charged on a smaller balance | What happens if the repayment equals the monthly interest? :: The balance never falls
m Tess took off the repayment before adding interest :: Interest is charged on the full balance first
e $1000 at 2% a month, paying $200. Balance after 1 month? :: $820
@sheets|Spreadsheets for loans and investments|MA5-FIN-C-02
l build a spreadsheet to model balances over time
k A formula starts with = and uses cell names, such as =B2*0.05
k Fill down copies a pattern to the next rows
k $ fixes a cell so it does not change when filled down: =B2*$E$1
x Row 2 holds a balance of 1000 in B2. The rate is in E1. Write formulas for the interest in C2 and the new balance in D2.
- C2: =B2*$E$1 :: The rate cell is fixed
- D2: =B2+C2 :: Balance plus interest
- B3: =D2 :: The next row starts with the new balance
t B2 holds 500 and E1 holds 0.04. What does =B2*$E$1 show? :: 20
1 Formula to add A1 and A2 :: =A1+A2 | Formula to halve C5 :: =C5/2 | B2 is 800. What does =B2*1.05 show? :: 840
2 Formula for 12% depreciation of B2 :: =B2*0.88 | Formula for a balance with a repayment in E2 :: =B2+C2-$E$2 | Filling down =B2*$E$1 gives what in the next row? :: =B3*$E$1
3 What goes wrong if the $ signs are left out? :: The rate cell moves down and becomes empty | How can the sheet show when a balance doubles? :: Fill down until the balance is at least twice the first
m Ken typed B2*0.05 and saw text, not a number :: A formula must start with =
e Write a formula for B2 increased by 3% :: =B2*1.03
@sigfig|Decimal places and significant figures|MA5-MAG-C-01
l round to a number of significant figures
k Count significant figures from the first non-zero digit
k Zeros at the start do not count. Zeros between digits do.
k Fill with zeros to keep the place value of large numbers
x Round 0.040 762 to 3 significant figures
- The first non-zero digit is 4 :: Start counting here
- 4, 0, 7, and the next digit is 6, so round up
- 0.0408
t Round 58 349 to 2 significant figures :: 58 000
1 Round 4.678 to 2 significant figures :: 4.7 | Significant figures in 305 :: 3 | Round 872 to 1 significant figure :: 900
2 Round 0.005 28 to 2 significant figures :: 0.0053 | Round 19 962 to 3 significant figures :: 20 000 | Significant figures in 0.0070 :: 2
3 Estimate 612 × 0.0489 using 1 significant figure :: 600 × 0.05 = 30 | Why can 20 000 have 3 significant figures? :: The first two zeros came from rounding 19 962
m Flo rounded 0.0362 to 1 significant figure as 0.0 :: The first significant figure is 3: 0.04
e Round 0.6185 to 2 significant figures :: 0.62
`);
