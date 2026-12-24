---
title: "Linux: a few tricks with the Vim editor"
description: "Vim (or vi) is one of the powerful editors in the Linux terminal. Here are a few useful tricks when using Vim on Linux."
---

Vim (or vi) is one of the powerful editors in the Linux terminal. Here are a few useful tricks when using Vim on Linux.

![](https://1.bp.blogspot.com/-Jls16PZ6Obc/VTsuvm57idI/AAAAAAAACU8/AmSffEltsSw/s1600/vim.png)

These commands are used in command mode. If you are in edit mode, switch to command mode by pressing: [esc]

## Align columns of data

Command:

```
:%!column -t
```

## Select by column / by line

Press v and use the movement keys (jkhl) to select a region of text by line.
Press Ctrl+v and use the movement keys (jkhl) to select a region of text by column.

## Move a whole column

- Select the whole column
- Press Shift + → to shift the column right. Press Shift + ← to shift the column left.

## Insert one character into a column

- Select the whole column (use ctrl+v)
- Shift + I
- Type the character you want to insert.
- esc

## Conclusion

Vim is a very powerful tool once you understand how to use it. The tricks above are basic features, but they are very useful when you work with data or code. Practice, and Vim gets more familiar over time.
