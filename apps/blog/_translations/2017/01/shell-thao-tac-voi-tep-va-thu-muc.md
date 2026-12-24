---
title: "Shell: Every File and Folder Operation in Bash"
description: "Bash on Linux is a very strong tool once you know how to use it. This post lists file and folder operations (copy, move, rename, zip, and more). Like a hacker :))"
---

Bash on Linux is a very strong tool once you know how to use it. This post lists file and folder operations (copy, move, rename, zip, and more). Like a hacker :))

![](https://1.bp.blogspot.com/-LFMgOUBzTRc/WIWIaGmpQzI/AAAAAAAAieU/kvAZPXb218k53BpTdGwnVJQbL4KyhjtRgCLcB/s1600/Screenshot%2Bfrom%2B2017-01-23%2B11-36-34.png)

## copy a file

Copy `readme.txt` into the `documents` folder

```bash
cp readme.txt documents/
```

## duplicate a file

```bash
cp readme.txt readme.bak.txt
```

## copy a folder

Copy the `myMusic` folder into the `myMedia` folder

```bash
cp -a myMusic myMedia/
# or
cp -a myMusic/ myMedia/myMusic/

```

## duplicate a folder

Watch the trailing /

```bash
cp -a myMusic/ myMedia/
# or if `myMedia` folder doesn't exist
cp -a myMusic myMedia/

```

## move a file

Move `readme.txt` into the `documents/` folder

```bash
mv readme.txt documents/
```

Always put a trailing / on the directory, [for this reason](http://unix.stackexchange.com/a/50533).

## rename a file

Rename by moving it

```bash
mv readme.txt README.md

```

## move a folder

Same idea as moving a file

```bash
mv myMedia myMusic/
# or
mv myMedia/ myMusic/myMedia

```

## rename a folder

```bash
mv myMedia/ myMusic/

```

## create a new file

Create an empty file

```bash
touch 'new file'

```

or

```bash
> 'new file'

```

## create a new folder

```bash
mkdir 'untitled folder'

```

or

```bash
mkdir -p 'path/may/not/exist/untitled folder'

```

## show file/folder size

```bash
stat -x readme.md

```

or

```bash
du -sh readme.md

```

## open a file with the default program

Open a file in the GUI

```bash
open file       # on macOS
xdg-open file   # on Linux

```

## zip a folder

Zip one folder

```bash
zip -r archive_name.zip folder_to_compress

```

## unzip a folder

Unzip a zip file

```bash
unzip archive_name.zip

```

## remove a file

Delete it for good. You cannot restore the file.

```bash
rm my_useless_file
```

## remove a folder

```bash
rm -r my_useless_folder
```

## list folder contents

List what is in the folder

```bash
ls -la my_folder

```

## tree view a folder and its subfolders

show it as a directory tree

```bash
tree                                                       # on Linux
find . -print | sed -e 's;[^/]*/;|____;g;s;____|; |;g'     # on macOS

```

![](https://4.bp.blogspot.com/-tK8h8jZr_bE/WIWEVOZOijI/AAAAAAAAieI/M-j88WoOPgwUof29-7baFsDsniPOoLXPgCLcB/s1600/Screenshot%2Bfrom%2B2017-01-23%2B11-01-08.png)

## find a stale file

Find every file modified more than 5 days ago.

```bash
find my_folder -mtime +5
```
