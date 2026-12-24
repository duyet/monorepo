---
title: "Duckling: Parse Text into Structured Data"
description: "Duckling is a Haskell library from Facebook. It parses text into structured data. It is useful for text analysis in NLP, and especially for chatbots."
---

**[Duckling](https://github.com/facebook/duckling)** is a Haskell library from Facebook. It parses text into structured data. It is useful for text analysis in NLP, and especially for **chatbots**.  
[![](https://1.bp.blogspot.com/-EDgp745KklY/WopyCVizV7I/AAAAAAAAqbc/-xBWh3Ve4xg9DQGDY8YMbLiB688d-zXagCK4BGAYYCw/s1600/carbon_duckling.png)](https://1.bp.blogspot.com/-EDgp745KklY/WopyCVizV7I/AAAAAAAAqbc/-xBWh3Ve4xg9DQGDY8YMbLiB688d-zXagCK4BGAYYCw/s1600/carbon_duckling.png)  
Github: **[https://github.com/facebook/duckling](https://github.com/facebook/duckling)**

## Use it

Compile and run the binary

    $ stack build$ stack exec duckling-example-exe

That starts an HTTP server. To use the API, send a request like this:

    $ curl -XPOST https://0.0.0.0:8000/parse --data 'locale=en_GB&text=tomorrow at eight'

**exe/ExampleMain.hs** has examples for wiring Duckling into a Haskell project. If your project is not Haskell, you can still use it by sending an HTTP request to the server above.

I deployed a Duckling server here so people can try it quickly: **[https://duyet-duckling-bkykfkyksj.now.sh](https://duyet-duckling-bkykfkyksj.now.sh/)**

## Supported dimensions

Duckling supports many languages and dimensions (Vietnamese shows up in a few of them). This table is a sample of the dimensions Duckling supports:

| Dimension | Example input | Example value output |
| --- | --- | --- |
| `AmountOfMoney` | `"42€"` | `{"value":42,"type":"value","unit":"EUR"}` |
| `Distance` | `"6 miles"` | `{"value":6,"type":"value","unit":"mile"}` |
| `Duration` | `"3 mins"` | `{"value":3,"minute":3,"unit":"minute","normalized":{"value":180,"unit":"second"}}` |
| `Email` | `"duckling-team@fb.com"` | `{"value":"duckling-team@fb.com"}` |
| `Numeral` | `"eighty eight"` | `{"value":88,"type":"value"}` |
| `Ordinal` | `"33rd"` | `{"value":33,"type":"value"}` |
| `PhoneNumber` | `"+1 (650) 123-4567"` | `{"value":"(+1) 6501234567"}` |
| `Quantity` | `"3 cups of sugar"` | `{"value":3,"type":"value","product":"sugar","unit":"cup"}` |
| `Temperature` | `"80F"` | `{"value":80,"type":"value","unit":"fahrenheit"}` |
| `Time` | `"today at 9am"` | `{"value":"2016-12-14T09:00:00.000-08:00","grain":"hour","type":"value"}` |
| `Url` | `"https://api.wit.ai/message?q=hi"` | `{"value":"https://api.wit.ai/message?q=hi","domain":"api.wit.ai"}` |
| `Volume` | `"4 gallons"` | `{"value":4,"type":"value","unit":"gallon"}` |

## Closing

More guides, and how to extend Duckling, are on the project's Github page.
