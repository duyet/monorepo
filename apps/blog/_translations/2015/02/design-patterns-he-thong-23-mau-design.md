---
title: "Design Patterns: the 23 GoF patterns"
description: "The design pattern catalog currently has 23 patterns defined by the Gang of Four. It is basic knowledge, and it does not go out of date in software engineering."
---

The design pattern catalog currently has 23 patterns, defined in "**Design Patterns: Elements of Reusable Object-Oriented Software**", a classic book by the Gang of Four.

## About the authors

The authors are **Erich Gamma**, **Richard Helm**, **Ralph Johnson**, and **John Vlissides**, also known as the **"Gang of Four"** or simply "**GoF**". You can say this set of patterns is enough, and a good fit, for the analysis, design, and construction problems of software at the present time. The patterns are split into 3 groups: **Creational** (5 patterns), **Structural** (7 patterns), and **Behavioral** (11 patterns).

## The list of 23 patterns

### Creational (the creation group)

| No. | Name | Intent | How often it is used |
| --- | --- | --- | --- |
| 1 | Abstract Factory | Provide an interface for creating objects (that are related) without specifying the class, or deciding the concrete class that creates each object. | high |
| 2 | Builder | Separate the construction of a complex object from its representation, so the same construction process can create different representations. | medium-low |
| 3 | Factory Method | Define an interface for creating an object, but let the subclass decide which class is used to create it. Factory Method lets a class hand object creation off to a subclass. | high |
| 4 | Prototype | Specify the kind of objects to create by using a prototype object, and create new ones by copying that prototype. | medium |
| 5 | Singleton | Make sure a class has only one instance, and provide one global access point to it. | high-medium |

### Structural (the structure group)

| No. | Name | Intent | How often it is used |
| --- | --- | --- | --- |
| 6 | Adapter | Because of a compatibility problem, change the interface of a class into another interface that fits what the user of the class needs. | high-medium |
| 7 | Bridge | Separate the meaning of a problem from its implementation, so both parts (meaning and implementation) can change independently of each other. | medium |
| 8 | Composite | Organize objects in a tree hierarchy. Every object in the structure is handled in the same uniform way. Build a containment hierarchy between objects. The client can treat the containing object and the contained object the same, which makes the code more general. | high-medium |
| 9 | Decorator | Attach extra responsibility to an object (extend its behavior) at runtime (dynamically). | medium |
| 10 | Facade | Provide one uniform interface for a set of interfaces in a subsystem. It defines an interface higher than the ones that already exist, so the subsystem is easier to use. | high |
| 11 | Flyweight | Use sharing to work efficiently on a large number of fine-grained objects (paragraphs, lines, columns, characters, and so on). | low |
| 12 | Proxy | Provide a stand-in for another object, to support or control access to that object. The stand-in is called a proxy. | high-medium |

### Behavioral (the interaction group)

| No. | Name | Intent | How often it is used |
| --- | --- | --- | --- |
| 13 | Chain of Responsibility | Fix the coupling between the sender and the receiver of a message. Receiving objects are linked into a chain, and the message is passed along that chain until it meets the object that handles it. Avoid a hard binding between the element that sends the request and the element that receives and handles the request. | medium-low |
| 14 | Command | Each request (some operation) is wrapped as an object. Requests are stored and sent as objects. Encapsulate a request in an object, so you can parameterize the program that receives the request and run operations on the request: queue, log, undo, and so on. | high-medium |
| 15 | Interpreter | Support defining a grammar representation and an interpreter for a language. | low |
| 16 | Iterator | Access the elements of an aggregate object (list, array, ...) in sequence, without depending on the internal representation of those elements. | high |
| 17 | Mediator | Define an object that wraps communication among a number of objects. | medium-low |
| 18 | Memento | Capture and restore the internal state of an object without breaking encapsulation of the data. | low |
| 19 | Observer | Define a one-to-many dependency between objects so that when one object changes state, every object that depends on it changes too. | high |
| 20 | State | Let an object change its behavior when its internal state changes. It feels as if the object's class changed. | medium |
| 21 | Strategy | Wrap a family of algorithms in classes of objects, so the algorithm can change independently of the program that uses it. Provide a family of algorithms and let the client pick a concrete algorithm when it uses them. | high-medium |
| 22 | Template method | Define the skeleton of an algorithm: a general algorithm that calls methods not yet implemented in the base class. Implementing those methods is delegated to the subclasses. | medium |
| 23 | Visitor | Let you define a new operation on the elements of an object structure without changing the classes that define that structure. | low |

## Conclusion

In later posts I will go deeper into the 3 main groups, and finally into each pattern in each group.
