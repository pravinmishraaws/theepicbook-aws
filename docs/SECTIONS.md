# What each course section starts from

One version of the app is used in every section. Only the settings and the AWS parts around it change.

| Section | Starts from | What changes |
|---|---|---|
| 1. Start here | Nothing | `deploy/launch.sh` as EC2 user data puts the whole shop on one server |
| 2. Cloud basics | Shop of section 1, or no server | Nothing in the app |
| 3. IAM | The same | Users and groups for the EpicReads team |
| 4. EC2 | An empty Amazon Linux 2023 server | The student installs Node.js, MySQL, the app, Nginx and the service by hand, with the README |
| 5. VPC | An AMI of the section 4 server | The same shop in its own network, with a domain name |
| 6. RDS | Section 5 | New `DB_HOST`, `DB_USER` and `DB_PASSWORD`, then `npm run db:setup`. MySQL on the server is switched off |
| 7. S3 | Section 6 | Upload `public/assets` to `assets/` in the bucket, then set `ASSET_BASE_URL` to the CloudFront address. The database password comes from Secrets Manager |
| 8. The store is down | Section 7 | Four faults. `/health/ready` and the error page help to find them |
| 9. High availability | Section 7, working | `deploy/launch.sh` with `DB_HOST` and `DB_SECRET_ID` in a launch template. Health check path: `/health` |
| 10. CloudFormation | An empty Region or account | The same launch script inside the template |
| 11. Beyond servers | Section 9 | To be decided: this app has no container file yet |
| 12. Clean-up | Everything above | Delete the stacks, the database, the buckets and the AMI |

Copy the design files to S3 with:
```bash
aws s3 cp public/assets s3://YOUR_BUCKET/assets --recursive
```
