---
title: 8 Serverless Platforms Worth Using Today
description: "A few of the best serverless platforms for your app right now."
---

Serverless architecture does not mean you have no servers. It means you manage fewer of them. In a traditional app you manage everything, from application logic on a VM, a physical machine, or a cloud server. That is changing.

A serverless architecture gives you a few things:

- You stop caring about the hosting runtime (Node.js, Python, Go, and so on)
- You pay only for what you use (cost-effective)
- You stop worrying about a traffic spike (scalable)
- The serverless provider handles security and application updates
- Easy to integrate with other services
- Fast to deploy, fast to change

The important part: developers and business owners can focus on the code. Specialists run that code for you.

Here are some FaaS (Functions as a Service) options.

# 1. AWS Lambda

[AWS Lambda](https://aws.amazon.com/lambda/) is one of the top candidates, from AWS. At first Lambda only supported Node.js. Now you can run Python, Go, Java, and C#.

![](https://4.bp.blogspot.com/-i6E1jLX5Ebo/XU4-S8lgbpI/AAAAAAABFWo/UhzrkUDRYAgtM4_ibuF8AE-Md59bu2s1gCK4BGAYYCw/s1600/aws-lambda.png)

As the figure shows, you upload code and Lambda runs it. You can trigger it by hand, or automatically from other AWS services or a web application.

AWS Lambda helps with real-time work: file processing, streaming, data validation, data transformations, handling API requests, and so on.

A few features that stand out:

- Deep integration with other AWS services
- Stateless Lambda functions
- High-available and fault-tolerant infrastructure
- Logging and monitoring (AWS CloudWatch)
- Automatic scaling
- ...

On the free tier, AWS gives you **1 million requests** and **400,000 GB-seconds** of compute time. Fine for personal projects and small ones.

# 2. Cloudflare Workers

[Cloudflare](https://cloudflare.com) is not only a CDN and security company. They offer a lot of other services.

Recently Cloudflare launched [Cloudflare Workers](https://www.cloudflare.com/products/cloudflare-workers/), which lets you run JavaScript on 150 of their data centers around the world.

Cloudflare uses the V8 JS engine. If you need JavaScript to run faster, try Workers.

![](https://3.bp.blogspot.com/-YEcQW5CMowM/XU47r2PXLJI/AAAAAAABFWQ/KbBfS4sgDyQm5ZnRXSKP3Lxecd3HtEJUwCK4BGAYYCw/s1600/cloudflare-workers-e1552762535324.png)

You can integrate Workers with the [Serverless framework](https://serverless.com/) for a faster deploy. Cloudflare Workers starts at $5 a month. There are ready-made [script recipes](https://developers.cloudflare.com/workers/recipes/).

# 3. Now.sh

[Now by Zeit](https://zeit.co/now) is a very nice service for developers. You write code and push. Now does the rest. You do not think about hosting optimization or config.

![](https://1.bp.blogspot.com/-njcOOJws1gc/XU4-GxoBUwI/AAAAAAABFWg/ATJ8hG7aPlgQy072zb0jPT1g3ZSuM-JZACLcBGAs/s1600/Screen%2BShot%2B2019-08-10%2Bat%2B10.43.54%2BAM.png)

Now supports Node.js, PHP, Go, React, and more. It also saves work by rebuilding only the parts of the repo that changed. Now is free, and you pay more as the app grows.

# 4. Azure Functions

Like AWS Lambda, [Azure Functions](https://azure.microsoft.com/en-us/services/functions/) supports a lot of languages:

- Javascript
- C#
- F#
- Java
- Python
- PHP
- TypeScript
- Bash
- PowerShell

Azure Functions handles infrastructure for your app and scales up or down when it needs to. You do not pick a capacity plan.

You can trigger a function from a web app, an HTTP API from a mobile app, blob storage, a stream, a webhook, and so on.

![Azure Functions](https://azure.microsoft.com/svghandler/functions/?width=600&height=315)

Price is based on the total time spent running the code. There is no upfront cost. Azure includes 1 million executions for free.

# 5. Google Cloud

Google Cloud offers [a set of serverless computing options](https://cloud.google.com/serverless/).

![Serverless computing GCP](https://2.bp.blogspot.com/-qldMB_ilBXo/XU5A7We4OkI/AAAAAAABFW8/2OGXEBDl4VIwD_RzsNaDcBzCsg1TE958wCK4BGAYYCw/s1600/Screen%2BShot%2B2019-08-10%2Bat%2B10.58.23%2BAM.png)

**App Engine** is fully managed for web and mobile. You can deploy PHP, Python, C#, Node.js, Ruby, Go, and more. You pay for the resources you use, and it scales with traffic.

**Cloud Functions** is an event-driven platform that runs Node.js, Golang, and Python. You can use Functions for an IoT backend, API processing, chatbots, sentiment analysis, stream processing, and more.

**Firebase Functions** is another version of Cloud Functions.

There is more: Storage, Firestore, BigQuery, Dataflow, Pub/Sub, ML Engine. Together that is enough to build a full system for a company.

# 6. IBM Cloud Functions

[IBM Cloud Functions](https://cloud.ibm.com/functions/) is built on Apache OpenWhisk, for apps that run when an event triggers them.

![IBM Cloud Functions](https://2.bp.blogspot.com/-C7R-_R3M35Y/XU5ChgIbh4I/AAAAAAABFXQ/SKp4sfa16WckI_85SvI2AbOUB13_BDZOwCK4BGAYYCw/s1600/Screen%2BShot%2B2019-08-10%2Bat%2B11.04.57%2BAM.png)

There are many guides for building serverless apps, APIs, mobile backends, searchable video, and so on.

# 7. Alibaba Function Compute

A solid choice for an app that runs in China. Alibaba is a large cloud provider there, and they have their own serverless functions. The features and the way it works look like the other providers.

Below is a diagram of a serverless backend from Alibaba:

![](https://1.bp.blogspot.com/-FiatH7qdS0s/XU5DlXF7h2I/AAAAAAABFXg/C_bHlQ1yotgYcfWZle0l9mRFbraGTkyqQCK4BGAYYCw/s1600/TB1OuNEG7yWBuNjy0FpXXassXXa-1530-1140.png)

Alibaba includes 1 million requests a month for free. Worth a try.

# 8. EdgeEngine

[EdgeEngine](https://www.stackpath.com/products/edge-computing/serverless-scripting/) by StackPath deploys serverless functions written in JS, Perl, Rust, Go, C++, PHP, and more, with very fast execution and response time. They claim under 50ms. It works a lot like Cloudflare Workers.

![](https://4.bp.blogspot.com/-gL5OCoFFI9o/XU5Eb51EYHI/AAAAAAABFXs/eXY1IJgiPCg7wsiT-1y7IC07Ip5gwfxdgCK4BGAYYCw/s1600/stackpath-edgeengine-instant-global-deployment-1.png)

Pricing starts at $10 a month, including 15 million requests and unlimited scripts.

# Conclusion

Serverless is a good way to cut hosting cost and the cost of managing infrastructure. Moving an existing app to serverless can be hard and risky. If you are building something new, you can decide whether a serverless architecture is worth it.

Good luck!
