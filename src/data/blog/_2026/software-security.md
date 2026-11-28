---
title: DevSecOps From Zero to Hero
slug: devsecops-from-zero-to-hero
description: Software security, Ops and Terraform. DevSecOps engineers pave road for the development team, never gatekeeping them.
pubDatetime: 2026-11-27
modDatetime: 2026-11-28
draft: true
---

I believe DevSecOps engineers should make everyone's life easier by paving roads for the company and teams, rather than gatekeeping.

Unfortunately, that seems to be a high standard in practice. I decided to try it myself to see how hard it really is. Wish me luck.

## Static Application Security Testing (SAST)

Is a white-box testing method.

Semgrep

## Software composition analysis(SCA)

Trivy Dependabot

## Open Policy Agent (OPA)

<https://www.openpolicyagent.org/>

## OWASP Top 10

TODO

## Terraform

From zero to hero.

<https://developer.hashicorp.com>

### HCL

`backend` is where to store the lock files and state files. It can be a S3 bucket, or local files.

`locals` the local variables.

`variable` variables, with type and description fields.

`output` exposes the values for references. Similar to the function returnings in programming.

`module` is a group of multiple resources. Like any other abstraction in software engineering, think about whether you really need it.

`moved` for refactoring. Otherwise terraform can't recognize them as the same resource.

```text
moved {
  from = aws_instance.a
  to   = aws_instance.b
}
```

## Checkov

> Checkov scans cloud infrastructure configurations to find misconfigurations before they're deployed.

<https://www.checkov.io/>

```sh
checkov -d . --compact
```

Tried it on my lab project and immediately caught two real issues in my security group module:

```text
By Prisma Cloud | version: 3.4.11

terraform scan results:

Passed checks: 12, Failed checks: 2, Skipped checks: 0

...

Check: CKV_AWS_23: "Ensure every security group and rule has a description"
	PASSED for resource: aws_security_group.app_sg
	File: /main.tf:9-28
	Guide: https://docs.prismacloud.io/en/enterprise-edition/policy-reference/aws-policies/aws-networking-policies/networking-31
Check: CKV_AWS_23: "Ensure every security group and rule has a description"
	FAILED for resource: module.payment_sg.aws_security_group.this
	File: /modules/service-sg/main.tf:1-24
	Calling File: /team/main.tf:1-7
	Guide: https://docs.prismacloud.io/en/enterprise-edition/policy-reference/aws-policies/aws-networking-policies/networking-31
Check: CKV_AWS_382: "Ensure no security groups allow egress from 0.0.0.0:0 to port -1"
	FAILED for resource: module.payment_sg.aws_security_group.this
	File: /modules/service-sg/main.tf:1-24
	Calling File: /team/main.tf:1-7
	Guide: https://docs.prismacloud.io/en/enterprise-edition/policy-reference/aws-policies/aws-networking-policies/bc-aws-382
```
