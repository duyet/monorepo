---
title: "PHP: what is new in PHP 7"
description: "The stable PHP version in use today is PHP 5.6. After some debate, the team decided to skip the name PHP 6. PHP 6 already existed in the past as an experimental project, but for some reason it was never finished."
---

The stable PHP version in use today is PHP 5.6. After some debate, the team decided to skip the name PHP 6. PHP 6 already existed in the past as an experimental project, but for some reason it was never finished.

To keep people from mixing up that old experiment with this newest release, the new release is called PHP 7.

![](https://4.bp.blogspot.com/-qvsCP3kPz40/VdeEECDHEqI/AAAAAAAACwQ/JD4OFlHjdbo/s1600/php7.jpeg)

## 1. A completely new Zend Engine core

The Zend Engine has powered PHP since 1999, when it shipped with PHP 4. Zend — do not confuse it with the Zend Framework — is an open-source execution engine written in C that interprets PHP. The current PHP 5.X line uses Zend Engine II, which strengthened the original engine, added an extended object model, and made the language run a lot faster.

PHP 7 has a completely new engine called [PHP#NG (Next Generation).](https://wiki.php.net/phpng)

## 2. Twice as fast

The easiest win to see in the new PHPNG engine is the performance jump. The PHPNG team rebuilt the Zend Engine, notably by using memory better and adding a just-in-time (JIT) compiler that compiles at run time instead of before execution.

What did that get them? The chart below, from the Zend Performance Team, compares execution speed. PHP 7 does not only make your code faster. You also need fewer servers to serve the same number of users.

[![](https://1.bp.blogspot.com/-bvsVfhq0zCY/VdeEobNR46I/AAAAAAAACwY/8WKnpvl5kbg/s400/frameworks-php7-performance.jpg)](https://1.bp.blogspot.com/-bvsVfhq0zCY/VdeEobNR46I/AAAAAAAACwY/8WKnpvl5kbg/s1600/frameworks-php7-performance.jpg)

## 3. Easier error handling

Catching fatal errors has never been easy for PHP developers, to put it mildly. The new Engine Exceptions let you replace those errors with exceptions. If an exception is not caught, PHP still returns fatal errors the way PHP 5.X does today.

The new `\EngineException` objects do not extend the `\Exception` base class. That keeps backward compatibility, and it gives you two different exception types for error handling: the traditional ones, and engine exceptions.

So developers can catch both, PHP 7 introduces a new parent class named `\BaseException`.

[![](https://4.bp.blogspot.com/-SBPiijvhSbU/VdeE3wQItNI/AAAAAAAACwg/itPw1d2pg38/s1600/engine-exceptions.jpg)](https://4.bp.blogspot.com/-SBPiijvhSbU/VdeE3wQItNI/AAAAAAAACwg/itPw1d2pg38/s1600/engine-exceptions.jpg)

## 4. Support for 64-bit Windows

PHP is a well-known piece of the [LAMP stack (Linux - Apache - MySQL - PHP)](http://www.webopedia.com/TERM/L/LAMP.html), so its native environment is Linux. You can also run it on Windows. PHP 5.X did not offer 64-bit integers or large-file support, so until now x64 builds were treated as experimental.

PHP 7 changes that with consistent 64-bit support. Both 64-bit integers and large files are supported, so you can run the language on 64-bit Windows with more confidence.

## 5. New spaceship and null coalescing operators

The spaceship operator's official name is the [Combined Comparison Operator](https://wiki.php.net/rfc/combined-comparison-operator). The new symbol looks like this: `<=>` (a simple spaceship, if you squint).

The spaceship operator returns 0 if both operands are equal, 1 if the left one is greater, and -1 if the right one is greater. It is also called a three-way comparison operator, and it already exists in other common languages such as Perl and Ruby.

[![](https://1.bp.blogspot.com/-8cdCb0-zoQ8/VdeFPFtMasI/AAAAAAAACwo/G8PWAxpL5Z4/s1600/spaceship-operator.jpg)](https://1.bp.blogspot.com/-8cdCb0-zoQ8/VdeFPFtMasI/AAAAAAAACwo/G8PWAxpL5Z4/s1600/spaceship-operator.jpg)

The [null coalescing operator](https://wiki.php.net/rfc/isset_ternary) is two question marks (`??`). Use it when you want to check whether something exists and return a default if it does not. The coalesce operator returns the first operand if it exists and is not null, and the second operand otherwise.

Here is how the new operator shortens basic declarations:

[![](https://1.bp.blogspot.com/-O_p79UCnKkA/VdeFa5KBk3I/AAAAAAAACww/0iEDGZTx408/s1600/null-coalesce-operator.jpg)](https://1.bp.blogspot.com/-O_p79UCnKkA/VdeFa5KBk3I/AAAAAAAACww/0iEDGZTx408/s1600/null-coalesce-operator.jpg)

## 6. Type declarations

Have you ever wanted to stop unexpected return values by declaring what a function returns? PHP 7 lets you raise the quality of your code with return type declarations. Similar to Facebook's Hack.

The figure below is a very simple case: `foo()` is guaranteed to return an array.

[![](https://1.bp.blogspot.com/-2zHjiawNYrA/VdeFywqBqEI/AAAAAAAACw4/ttrGtND4lEo/s1600/return-type-declarations.jpg)](https://1.bp.blogspot.com/-2zHjiawNYrA/VdeFywqBqEI/AAAAAAAACw4/ttrGtND4lEo/s1600/return-type-declarations.jpg)

To push this further, PHP 7 adds 4 new scalar type declarations: int, float, string, and bool. These [new scalar types](https://wiki.php.net/rfc/scalar_type_hints_v5) let you say you expect an integer, float, string, or boolean back. The new scalar types in PHP 7 are also supported by type hints, which have let developers focus on parameter types since PHP 5.X.

## 7. Anonymous classes

PHP 7 lets you use [anonymous classes](https://wiki.php.net/rfc/anonymous_classes), a feature other object-oriented languages such as C# and Java already had. An anonymous class is a class with no name. The object it creates works the same as an object of a named class.

The syntax matches a normal PHP class, minus the class name. Used well, anonymous classes can speed execution up. They are a good fit when a class is used only once during a run, and when a class does not need to be documented.

[![](https://4.bp.blogspot.com/-w1THC0286Xk/VdeGMKnQKMI/AAAAAAAACxA/IicIXCkqa0Q/s1600/anonymous-classes.jpg)](https://4.bp.blogspot.com/-w1THC0286Xk/VdeGMKnQKMI/AAAAAAAACxA/IicIXCkqa0Q/s1600/anonymous-classes.jpg)

## 8. Easier imports from the same namespace

The new [Group Use Declarations](https://wiki.php.net/rfc/group_use_declarations) are a real gift if you import many classes from the same namespace. The new syntax cuts the noise, makes the code tidier and easier to read, and saves a lot of typing.

It also makes reading and debugging easier. Grouped use declarations show which imports belong to the same module.

[![](https://3.bp.blogspot.com/-MsDvGvGIWnU/VdeGdi-gG1I/AAAAAAAACxI/WbiQQB2x8oQ/s1600/group-use-declarations.jpg)](https://3.bp.blogspot.com/-MsDvGvGIWnU/VdeGdi-gG1I/AAAAAAAACxI/WbiQQB2x8oQ/s1600/group-use-declarations.jpg)
