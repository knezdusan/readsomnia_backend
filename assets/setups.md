READSOMNIA *****************************

## Ubuntu server

sudo -s         // gives the root access
apt-get update  // get the updates
apt-get upgrade // upgrades the system

*************************

## DigitalOcean droplet <<<<<

// Graceful reboot
sudo shutdown -r now 

*************************

## Firewall UFW <<<<<

sudo ufw status
$ Status: active

sudo ufw disable
sudo ufw enable

************************

## NGIX Server <<<<<

sudo systemctl status nginx

---
sudo systemctl start nginx 
sudo systemctl stop nginx 
sudo systemctl restart nginx

---
// After changes to config
sudo nginx -t
sudo nginx -s reload
// or
sudo systemctl reload nginx

************************

## Kill the process on port

sudo lsof -i tcp:5000
sudo kill -9 44475

***********************

## Font

Special Elite 
t.ly/cW5e


