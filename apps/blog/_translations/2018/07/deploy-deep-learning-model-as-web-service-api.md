---
title: Deploy a Deep Learning Model as a Web Service API
description: "I walk through deploying a deep learning model, specifically Keras, as a web service API. I use the Flask framework in Python and a Redis server as a message queue."
---

I walk through deploying a deep learning model, specifically Keras, as a web service API. I use the Flask framework in Python and a Redis server as a message queue. The system looks like this:

![](https://3.bp.blogspot.com/-msPb3Y2WcN8/W9nW7gASaMI/AAAAAAAA04w/P9xEh3pGAN8pRsJmaTgFHqssjUToQHo3wCLcBGAs/s640/deep-learning-web-app.png)

<!-- more -->

The source for this post is here: [https://github.com/duyet/deep-learning-web-app](https://github.com/duyet/deep-learning-web-app)

As in the figure, we have a `server.py` and a `worker.py`

1. `server.py` uses Flask as the API. It receives a POST request from the client with an image, converts the image to base64, generates an ID for the image, and pushes it into a queue in Redis.
   The server also waits for a value in Redis with `KEY=<image ID>`
2. `worker.py` checks the Redis queue continuously, takes an image out, decodes the image file, and feeds it to the Keras model. The result of `model.predict()` is pushed back into Redis, `KEY=<image ID>`, `VALUE=<predict output>`. It also removes the image from the Redis queue.
3. `server.py` has now found the value for `KEY=<image ID>` and returns the result to the client.

You can install it by following the instructions on Github.

#### 1. Install redis-server

On Ubuntu:

```bash
sudo apt-get install -y redis redis-server
```

Check the Redis server:

```bash
$ redis-cli ping
PONG
```

#### 2. Create a virtual environment and install the libraries:

```bash
virtualenv venv                   # create virtual environment folder
source ./venv/bin/activate        # activate env
pip install -r requirements.txt   # install packages
```

#### 3. Run worker.py

```bash
python worker.py
```

#### 4. Open another terminal and start server.py

```bash
python server.py
```

#### 5. Use Postman or cURL to test:

```bash
curl -X POST http://localhost:5000/predict \
        -F 'image=@file.png'
```

The result looks like this:

```json
{
  "predictions": [
    {
      "label": "web_site",
      "probability": 0.8858472108840942
    },
    {
      "label": "bow_tie",
      "probability": 0.06905359774827957
    },
    {
      "label": "laptop",
      "probability": 0.015353902243077755
    },
    {
      "label": "monitor",
      "probability": 0.005411265417933464
    },
    {
      "label": "notebook",
      "probability": 0.0035434039309620857
    }
  ],
  "success": true
}
```

`server.py` receives the request, an image, preprocesses it, encodes it as base64, and generates an image ID as a UUID4. Lines 61-65, the green box.

[![](https://2.bp.blogspot.com/-VcF18CjXrN8/W1IT6IMiVnI/AAAAAAAAxZk/KoVMaBpI2kIpH9wMZR2yyY6Ua0kZKhLOgCLcBGAs/s1600/p2.PNG)](https://github.com/duyet/deep-learning-web-app/blob/master/server.py#L62-L65)

[https://github.com/duyet/deep-learning-web-app/blob/master/server.py#L62-L65](https://github.com/duyet/deep-learning-web-app/blob/master/server.py#L62-L65)

The orange box: after pushing into the queue, the server waits to load the JSON result from Redis, `KEY=<image ID>`. Then it returns the result to the client.

In `worker.py` I use Keras's pre-trained [ResNet50](https://keras.io/applications/#resnet50) model, a network for recognition in images.

[![](https://2.bp.blogspot.com/-sY7FkoETCwE/W1ISXjDWZDI/AAAAAAAAxZY/fWLlDgMBsYUqbdq2P9S1S6-IPk50ZExmQCLcBGAs/s1600/p1.PNG)](https://github.com/duyet/deep-learning-web-app/blob/master/worker.py#L20)[https://github.com/duyet/deep-learning-web-app/blob/master/worker.py#L20](https://github.com/duyet/deep-learning-web-app/blob/master/worker.py#L20)

The worker loads the list of images in the queue, in batches (how many images the worker can process at once). For each image we decode the base64 to get the original image, the red box. Run `model.predict()` and store the result in Redis under `KEY=<ID>`.

[![](https://3.bp.blogspot.com/-SggMg0bZpc0/W1IV6zx-EoI/AAAAAAAAxZw/UzLguNzjCcUoeOS-BaqK9xwlNlkl2VoMgCLcBGAs/s1600/p3.PNG)](https://github.com/duyet/deep-learning-web-app/blob/master/worker.py#L56-L57)

[https://github.com/duyet/deep-learning-web-app/blob/master/worker.py#L56-L57](https://github.com/duyet/deep-learning-web-app/blob/master/worker.py#L56-L57)

That is enough to picture how to deploy a machine learning model as an API service. A real architecture needs more, and more complicated, improvements. For example, storing images in Redis is not a great idea, and you need a way to scale many workers, and so on.

I hope the post helps a bit. Comment if you have any questions.
