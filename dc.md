## Deployment tutorial
https://gist.github.com/bradtraversy/cd90d1ed3c462fe3bddd11bf8953a896

## DO Droplet Reboot
– sudo shutdown -r now


## Stop node
- pm2 stop app   (in /site dir)
- sudo lsof -i :5000     (look for PID)
- kill -15 PID

# Other pm2 commands
pm2 show app
pm2 status
pm2 restart app
pm2 stop app
pm2 logs (Show log stream)
pm2 flush (Clear logs)

# To make sure app starts when reboot
pm2 startup ubuntu

 ## Crons
 - location: /var/spool/cron/crontabs/ro/
 - crontab -u ro -e   (edit crone)
 - crontab -l     (list all crons)



 ## SQL statements:

 1. __Featured - Get all books that are showing up at least in 3 lists__
  ```select b.isbn10, count(b.isbn10) as Count, c.* from (select distinct a.isbn10, list from lists as a) as b left join books as c on b.isbn10 = c.isbn10 group by b.isbn10 having count(b.isbn10) > 2 order by count(b.isbn10) desc;```