---
title: "Python: Detect Cars with OpenCV"
description: "I walk through using OpenCV to detect cars in an image (a video frame) with Haar features, using a model file that is already trained."
---

I walk through using OpenCV to detect cars in an image (a video frame) with [Haar features](https://en.wikipedia.org/wiki/Haar-like_features), using a model file that is already trained.

The post is only to show the OpenCV code. It does not go deep into the algorithm. I also show how to build and install OpenCV on Ubuntu, then a small program that detects a region in an image, decides whether it is a car, and draws a rectangle around it.

## Install OpenCV on Ubuntu

On Windows or Fedora you can install it easily [from this guide](http://docs.opencv.org/3.0-beta/doc/py_tutorials/py_setup/py_table_of_contents_setup/py_table_of_contents_setup.html#py-table-of-content-setup). I use Ubuntu, so I have to build from source.

Install a few packages and libraries before building OpenCV:

```
sudo apt-get install build-essential cmake pkg-config
sudo apt-get install libjpeg8-dev libtiff5-dev libjasper-dev libpng12-dev # image
sudo apt-get install libavcodec-dev libavformat-dev libswscale-dev libv4l-dev # codec, video
sudo apt-get install libgtk-3-dev # opencv GUI
sudo apt-get install libatlas-base-dev gfortran
```

Download the source from Github. I use version 3.1.0:

```
wget -O opencv.zip https://github.com/Itseez/opencv/archive/3.1.0.zip
unzip opencv.zip
wget -O opencv_contrib.zip https://github.com/Itseez/opencv_contrib/archive/3.1.0.zip
unzip opencv_contrib.zip
```

OpenCV depends on numpy

```
pip install numpy
```

Start building the source:

```bash
cd opencv-3.1.0/
mkdir build
cd build
cmake -D CMAKE_BUILD_TYPE=RELEASE \
    -D CMAKE_INSTALL_PREFIX=/usr/local \
    -D INSTALL_PYTHON_EXAMPLES=ON \
    -D INSTALL_C_EXAMPLES=OFF \
    -D OPENCV_EXTRA_MODULES_PATH=../../opencv_contrib-3.1.0/modules \
    -D BUILD_EXAMPLES=ON ..
```

Note: if the build fails with `stdlib.h: No such file or directory`, recreate the build directory and add `-D ENABLE_PRECOMPILED_HEADERS=OFF` to the cmake command.

After the build, to use Python 2, check that the Interpreter, Libraries, numpy, and packages paths are correct.

[![](https://2.bp.blogspot.com/-u1Fqw11luYo/WcE3gP_ykFI/AAAAAAAAngY/iPfg5bwKCcIVn5XTgM3SnVjKzf0QRBBegCLcBGAs/s1600/Screenshot%2Bfrom%2B2017-09-19%2B22-27-44.png)](https://2.bp.blogspot.com/-u1Fqw11luYo/WcE3gP_ykFI/AAAAAAAAngY/iPfg5bwKCcIVn5XTgM3SnVjKzf0QRBBegCLcBGAs/s1600/Screenshot%2Bfrom%2B2017-09-19%2B22-27-44.png)

Once cmake has no errors, start the build (`-j4` uses 4 cores)

```
make -j4
```

[![](https://4.bp.blogspot.com/-0SnmDeM2B0M/WcE4AXJN6JI/AAAAAAAAngg/KQt_S4_zH3Q8se_FZHqIhB-KcElleplMwCLcBGAs/s1600/Screenshot%2Bfrom%2B2017-09-19%2B22-29-22.png)](https://4.bp.blogspot.com/-0SnmDeM2B0M/WcE4AXJN6JI/AAAAAAAAngg/KQt_S4_zH3Q8se_FZHqIhB-KcElleplMwCLcBGAs/s1600/Screenshot%2Bfrom%2B2017-09-19%2B22-29-22.png)

Last step, install it into the OS:

```
sudo make install
sudo ldconfig
```

Done. Check that it installed:

[![](https://3.bp.blogspot.com/-ADZP1py__HQ/WcFHipA-fGI/AAAAAAAAngw/KqEojie1Hb4Bhr3CSXLZpfGpqkq7zXZhgCLcBGAs/s1600/Screenshot%2Bfrom%2B2017-09-19%2B23-35-52.png)](https://3.bp.blogspot.com/-ADZP1py__HQ/WcFHipA-fGI/AAAAAAAAngw/KqEojie1Hb4Bhr3CSXLZpfGpqkq7zXZhgCLcBGAs/s1600/Screenshot%2Bfrom%2B2017-09-19%2B23-35-52.png)

After a successful install, you can delete the source if you do not need it:

```
rm -rf opencv-3.1.0 opencv_contrib-3.1.0 opencv.zip opencv_contrib.zip
```

## Detect cars

Load the OpenCV library. If you use Jupyter Notebook, also import matplotlib so the image shows inline in the cell output.

```python
%matplotlib inline
import cv2

# Will use matplotlib for showing the image in notebook
# Sử dụng matplotlib để hiển thị ảnh trên notebook
from matplotlib import pyplot as plt
```

Download [cars.xml](https://github.com/duyet/opencv-car-detection/blob/master/cars.xml) and put it in the working directory. This is a cascade classifier for images. Next, read the image and convert it to gray.

We have this image:

[![](https://3.bp.blogspot.com/-Y8l5HW2tOko/WcKOUHuXN2I/AAAAAAAAni0/ImCsNb-J7WU9VSwmo4VJjlnKBrMuSO34wCLcBGAs/s1600/car3.jpg)](https://3.bp.blogspot.com/-Y8l5HW2tOko/WcKOUHuXN2I/AAAAAAAAni0/ImCsNb-J7WU9VSwmo4VJjlnKBrMuSO34wCLcBGAs/s1600/car3.jpg)

```python
car_cascade = cv2.CascadeClassifier('cars.xml')
img = cv2.imread('car3.jpg', 1)
gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
```

Use `detectMultiScale` to detect cars, then draw a rectangle to mark the position on the image.

```python
# Detect cars
cars = car_cascade.detectMultiScale(gray, 1.1, 1)

# Draw border
for (x, y, w, h) in cars:
    cv2.rectangle(img, (x,y), (x+w,y+h), (0,0,255), 2)
    ncars = ncars + 1
```

Finally, show the result

```python
# Show image
plt.imshow(img)
```

[![](https://4.bp.blogspot.com/-Q7hQ2nkdYOs/WcKOoh1NVhI/AAAAAAAAnjE/nuDEVWj14-stCPHc4aWj1UFc7GyGTudNwCK4BGAYYCw/s1600/result_car1.png)](https://4.bp.blogspot.com/-Q7hQ2nkdYOs/WcKOoh1NVhI/AAAAAAAAnjE/nuDEVWj14-stCPHc4aWj1UFc7GyGTudNwCK4BGAYYCw/s1600/result_car1.png)
Test a few other images:

[![](https://4.bp.blogspot.com/-CS1Ort8e2S8/WcKO5VqKyUI/AAAAAAAAnjI/H5ViCGDoxGcdtoE8qgaKdjoSuRsrKCM4gCLcBGAs/s800/car2.jpg)](https://4.bp.blogspot.com/-CS1Ort8e2S8/WcKO5VqKyUI/AAAAAAAAnjI/H5ViCGDoxGcdtoE8qgaKdjoSuRsrKCM4gCLcBGAs/s1600/car2.jpg)

[![](https://1.bp.blogspot.com/-Sx90cRHgP4s/WcKO5d4IRGI/AAAAAAAAnjM/gp0RZ17opasM_xxlTQGid7cX-WqC9BRRwCLcBGAs/s800/result_car2.png)](https://1.bp.blogspot.com/-Sx90cRHgP4s/WcKO5d4IRGI/AAAAAAAAnjM/gp0RZ17opasM_xxlTQGid7cX-WqC9BRRwCLcBGAs/s1600/result_car2.png)

Full source of the program above:

```python
import cv2
from matplotlib import pyplot as plt

car_cascade = cv2.CascadeClassifier('cars.xml')
img = cv2.imread('car3.jpg', 1)
gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

# Detect cars
cars = car_cascade.detectMultiScale(gray, 1.1, 1)

# Draw border
for (x, y, w, h) in cars:
    cv2.rectangle(img, (x,y), (x+w,y+h), (0,0,255), 2)
    ncars = ncars + 1

# Show image
plt.figure(figsize=(10,20))
plt.imshow(img)
```

Detection quality depends a lot on the pre-trained `cars.xml` cascade, so the result may not be completely accurate.

References:

- [http://docs.opencv.org/trunk/d7/d8b/tutorial_py_face_detection.html](http://docs.opencv.org/trunk/d7/d8b/tutorial_py_face_detection.html)
- [http://docs.opencv.org/2.4/doc/tutorials/objdetect/cascade_classifier/cascade_classifier.html](http://docs.opencv.org/2.4/doc/tutorials/objdetect/cascade_classifier/cascade_classifier.html)
- Source from this post: [https://github.com/duyet/opencv-car-detection](https://github.com/duyet/opencv-car-detection)
