---
title: Deploy a Production Node.js App with PM2 and Nginx
description: "How to install and ship a production Node.js project with Nginx and PM2."
---

How to install and ship a production Node.js project with Nginx and PM2.

![](https://3.bp.blogspot.com/-hgi6cDJuaP0/VxTAu2i1SII/AAAAAAAATkU/k_reis6UEhAElFCqjjolcrW6_j-bjZUfACK4B/s1600/logo_pm2.png)

## Prepare

Get the code onto the server. Use Git.

```
cd ~/project
git clone https://github.com/saveto-co/saveto && cd saveto
```

Then install the packages (npm, bower), plus whatever software and databases you need.

```
npm install
bower install

# Ví dụ
sudo apt-get install mongodb # mongodb
sudo apt-get install redis-server # redis
```

## Install Nginx and PM2

```
sudo apt-get install nginx
sudo npm install -g pm2
```

## Start PM2

Start the web server with PM2.

```
pm2 start app.js --name "app_name" # hay index.js tùy project
```

Or, for a project that uses grunt or gulp:

```
pm2 start $(which grunt) serve:dist --name "app_name" # production mode
```

```
Output:
┌──────────┬────┬──────┬──────┬────────┬───────────┬────────┬────────────┬──────────┐
│ App name │ id │ mode │ PID  │ status │ restarted │ uptime │     memory │ watching │
├──────────┼────┼──────┼──────┼────────┼───────────┼────────┼────────────┼──────────┤
│ app_name │ 0  │ fork │ 5871 │ online │         0 │ 0s     │ 9.012 MB   │ disabled │
└──────────┴────┴──────┴──────┴────────┴───────────┴────────┴────────────┴──────────┘
```

PM2 runs the Node.js app and restarts it when it crashes. It also ships plugins for a lot of other jobs: load balancing, zero-downtime source updates (ship new code without taking the server down), scale (grow capacity automatically), and pulling new source when Git updates.
More on PM2: [https://github.com/Unitech/pm2](https://github.com/Unitech/pm2)

In the example above, PM2 runs the app on port 9000. Open http://<ip>:9000 to check.

## Configure Nginx as a reverse proxy

Nginx's job here is to be a reverse proxy.

![](https://4.bp.blogspot.com/-8LFBF4hC2s0/VxS8sSs0c9I/AAAAAAAATkI/l1QxbaQsm-oS2KsmXjeAANx8OyeR_qLfACK4B/s1600/68747470733a2f2f6173736574732e6469676974616c6f6365616e2e636f6d2f61727469636c65732f6e6f64656a732f6e6f64655f6469616772616d2e706e67.png)

Open the nginx config.

```
sudo nano /etc/nginx/sites-available/default
```

Add to the file, or edit it, so it matches this:

```
server {
    listen 80;

    server_name example.com;

    location / {
        proxy_pass http://localhost:9000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

`example.com` is the domain. Change `localhost` and port `9000` to match your server. Then restart Nginx.

```
sudo service nginx restart
```

## Bonus

### Restart the application

```
pm2 restart <appname hoặc appid>
```

See the app name or app id with:

```
$ pm2 status

┌──────────┬────┬─────────┬──────┬────────┬─────────┬────────┬──────────────┬──────────┐
│ App name │ id │ mode    │ pid  │ status │ restart │ uptime │ memory       │ watching │
├──────────┼────┼─────────┼──────┼────────┼─────────┼────────┼──────────────┼──────────┤
│ quick    │ 0  │ cluster │ 8362 │ online │ 0       │ 12m    │ 110.535 MB   │ disabled │
│ quick    │ 1  │ cluster │ 8371 │ online │ 0       │ 12m    │ 111.191 MB   │ disabled │
└──────────┴────┴─────────┴──────┴────────┴─────────┴────────┴──────────────┴──────────┘

```

### PM2 pulls new code when you push to Git ([link](https://github.com/saveto-co/wiki/wiki/Production))

```
pm2 install pm2-auto-pull
```

```
[PM2][Module] Module downloaded
[PM2] Process launched
[PM2][Module] Module successfully installed and launched
[PM2][Module] : To configure module do
[PM2][Module] : $ pm2 conf <key> <value>
┌──────────┬────┬─────────┬──────┬────────┬─────────┬────────┬──────────────┬──────────┐
│ App name │ id │ mode    │ pid  │ status │ restart │ uptime │ memory       │ watching │
├──────────┼────┼─────────┼──────┼────────┼─────────┼────────┼──────────────┼──────────┤
│ quick    │ 0  │ cluster │ 8362 │ online │ 0       │ 12m    │ 110.535 MB   │ disabled │
│ quick    │ 1  │ cluster │ 8371 │ online │ 0       │ 12m    │ 111.191 MB   │ disabled │
└──────────┴────┴─────────┴──────┴────────┴─────────┴────────┴──────────────┴──────────┘
 Module activated
┌───────────────┬─────────┬────────────┬────────┬─────────┬─────┬─────────────┐
│ Module        │ version │ target PID │ status │ restart │ cpu │ memory      │
├───────────────┼─────────┼────────────┼────────┼─────────┼─────┼─────────────┤
│ pm2-auto-pull │ N/A     │ 9360       │ online │ 0       │ 25% │ 12.586 MB   │
└───────────────┴─────────┴────────────┴────────┴─────────┴─────┴─────────────┘
 Use `pm2 show <id|name>` to get more details about an app
```

Push the code to Git and pm2 pulls it and installs. You do not have to log into the server and do it by hand. Keep the source on the server on a `production` branch. See [how to work with Git branches](https://blog.duyet.net/2015/07/git-ki-thuat-chia-branch-branch-early.html) if you want the model this sits in.

PM2 has plenty of other useful features. Leave a comment below and I will help.
