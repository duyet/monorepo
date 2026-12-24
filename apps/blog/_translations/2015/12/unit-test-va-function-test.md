---
title: "Unit Tests and Integration Tests"
description: "One activity that makes or breaks a product or outsourcing project is software testing."
---

One activity that makes or breaks a product or outsourcing project is software testing.

![](https://3.bp.blogspot.com/-k9Gxf_MV1Gg/Vnfrm5xSgxI/AAAAAAAAMMs/bicR-4BjnmU/s1600/unit-test.jpg)

## What is software testing?

Anyone who has built software has done this, and knows it.
In the usual sense, software testing means "running" the software, or one feature of it, and seeing whether it "runs" the way you wanted. You can do that check in stages, after each feature or module is built, or at the end, once the software is finished.

## Unit Test

Unit Test — testing at the unit level

To understand unit tests, the first thing to pin down is: what is a software unit?

A unit is the smallest piece of software you can test. By that definition, a function, a procedure, a class, or a method can all be a unit.

The unit you pick is usually small, and its behavior is simple. Organizing the test, running it, recording the result, and analyzing it is not hard. If you find a bug, finding the cause and fixing it is also fairly easy, because you are looking inside one unit. A rule that comes from practice: time spent on unit tests pays you back by saving a lot of time and money on testing and bug fixes at the later levels.

Unit tests are usually written by the programmer. Do this as early as you can while writing code, and keep doing it through the whole development cycle. A unit test usually requires the tester to know the design and the code. The goal is to make sure the information processed and sent out of the unit is correct, given the input and what the unit is supposed to do. That usually means every branch inside the unit has to be tested, so you catch the branch that produces the bug. A branch is a sequence of statements executed inside a unit. For example, the statements after an If, between then and else, are a branch. Picking branches so the test stays simple and still covers the unit takes technique. Sometimes you need an algorithm to choose them.

Like other test levels, a unit test needs cases or scripts prepared ahead of time. Spell out the input, the steps, and the output you expect. Keep those cases and scripts. You will reuse them.

## Integration Test

Integration Test — testing the pieces together

An integration test combines the parts of an application and checks them as a finished application. A unit test checks components and units on their own. An integration test puts them together and checks how they talk to each other.

An integration test has 2 main goals:

- Find communication bugs between units.
- Integrate single units into small subsystems, and finally into the complete system, ready for system-level testing (System Test).

In a unit test, the programmer tries to find bugs in the unit's behavior and internal structure. There are a few simple checks on how the unit talks to related parts. The real communication around a unit is only fully tested when the units are integrated, during the integration test.

With a few exceptions, run integration tests only on units that were already tested carefully with unit tests, and only after every unit-level bug has been fixed. Some people get this wrong. They think that once a unit has passed its unit tests with fake interfaces, it does not need an integration test. In practice, integrating units creates situations that are completely different.

One strategy worth caring about: integrate one unit at a time. Take one unit and add it to a group of units that were already integrated and already passed earlier integration tests. Then you only have to check how the new unit talks to the system of units already in place. The number of checks drops a lot, and mistakes drop with it.

There are 4 kinds of checks in an integration test:

- Structure: similar to a white-box test (a test that makes sure the internals of a program run correctly). Focus on the internal structure, such as statements and branches inside.
- Functional: similar to a black-box test (a test that cares only about what the program does, not its internal structure). Look only at behavior against the technical requirements.
- Performance: check how the system runs.
- Stress: check the limits of the system.
