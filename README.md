# 028-TaiwaneseRemainder

[Try it!](https://christernilsson.github.io/TaiwaneseRemainder)

Use exactly the number of steps shown.

Make all hands point north (twelve o'clock)

Click on a clock ticks all clocks the number of ticks this clock has.

Tap the minus button below a clock to undo one step on that clock.

Reset undoes all clicks on the current puzzle.

For a total reset, open [the game](https://christernilsson.github.io/TaiwaneseRemainder/index.html) without URL parameters.

Start with two clocks and one click. Press OK after solving a puzzle to
add one clock, up to 30. An incorrect answer removes one clock, down to two.
The number of steps stays the same until you press **Steps++**.
This adds one step and starts a new puzzle with two clocks (up to 150 steps).

Copy the current puzzle URL from the address bar to share it.

The Solution button counts down five seconds per step before it becomes available.
Reset, reloading the same tab and showing the solution keep the original deadline.
It shows the number of clicks per clock.

Combinations shows the number of combinations.
* Example:
* Clocks: 2 and 3
* Steps: 2
* Combinations: 2+2=4, 2+3=5 and 3+3=6, that is three combinations.

## Puzzle generation

Breadth-first search (BFS) visits each clock position once, starting at zero.
Each click adds one clock's size to the running sum. Sums that differ by
a multiple of the product of the distinct primes give the same position.
Starting at 2, the game normally skips one or two primes in total. With eight
clocks the largest prime is 23 or 29. Consecutive new puzzles use
different clock sets. For longer puzzles the largest prime is increased
if needed to exceed the step count.

The game only considers positions first reached at the requested step count.
It tries several clock sets and favors solutions that use more distinct
clocks. This preference also breaks ties between equally short BFS paths.
It does not guarantee the fewest possible zeros.

In `js/utils.js`, `solve(ticks, sum, n)` reconstructs a BFS path when
the shortest solution takes exactly `n` clicks. The original
`solveDP(ticks, sum, n)` searches for an exact sum in exactly `n` clicks
and remains available for comparison.

## Solution using Wolfram Language

Use these functions
* [ChineseRemainder](https://reference.wolframcloud.com/cloudplatform/ref/ChineseRemainder.html)
* [KnapsackSolve](https://reference.wolframcloud.com/cloudplatform/ref/KnapsackSolve.html)

* Go to [Wolfram Language](https://wolfr.am/wpl-eiwl)
* File | New Notebook

### Challenge

Solve in two steps

![237](237.png)

[Try it](https://christernilsson.github.io/TaiwaneseRemainder/index.html?steps=2&ticks=2,3,7&rests=0,1,3)

### Phase 1

* Paste ```ChineseRemainder[{0,1,3},{2,3,7}]```
* shift-Enter
* Now you will see the result ```10```

### Phase 2

* Paste ```KnapsackSolve[{{2,1},{3,1},{7,1}},{10,2}]```
* shift-Enter
* Now you will see the answer ```{0, 1, 1}```
* 0 * 2 + 1 * 3 + 1 * 7 = ```10```

## Programming Exercise

### Phase 1

Write the function solve. It calculates the minimal total!

* assert 40, solve [7,11],[5,7]
* assert 23, solve [3,5,7],[2,3,2]
* assert 0, solve [3,11],[0,0] # 0 step
* assert 11, solve [3,11],[2,0] # 1 step (11 + 33k == 77)
* assert 4, solve [2,13],[0,4] # 2 
* assert 5, solve [2,5],[1,0] # 3 (5+10k == 15)
* assert 26, solve [5,11],[1,4] # 4 
* assert 55, solve [2,11,17],[1,0,4] # 5
* assert 48, solve [2,7,11],[0,6,4] # 6
* assert 129, solve [3,17,19],[0,10,15] # 7
* assert 132, solve [3,13,17],[0,2,13] # 8
* assert 93, solve [5,11,17],[3,5,8] # 9
* assert 174, solve [5,11,13,19],[4,9,5,3] # 10
* assert 189, solve [5,7,13,19],[4,0,7,18] # 11
* assert 178, solve [2,7,13,17],[0,3,9,8] # 12

### Phase 2

Write the function knapsack, packing a knapsack perfect.

* assert [1,3], knapsack [7,11],40 # 4 steps
* assert [3,0,2], knapsack [3,5,7],23 # 
* assert [0,1], knapsack [3,11],11 # 1 step
* assert [2,0], knapsack [2,13],4 # 2	
* assert [0,3], knapsack [2,5],15 # 3		OBS: k=1
* assert [3,1], knapsack [5,11],26 # 4
* assert [2,0,3], knapsack [2,11,17],55 # 5	
* assert [2,0,4], knapsack [2,7,11],48 # 6	
* assert [0,2,5], knapsack [3,17,19],129 # 7	
* assert [0,1,7], knapsack [3,13,17],132 # 8
* assert [5,0,4], knapsack [5,11,17],93 # 9		
* assert [0,2,0,8], knapsack [5,11,13,19],174 # 10
* assert [1,0,1,9], knapsack [5,7,13,19],189 # 11
* assert [0,1,4,7], knapsack [2,7,13,17],178 # 12 
