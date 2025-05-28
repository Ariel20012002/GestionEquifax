import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { 
  ResultadoGestorI,
  ResultadoMenuI,
  ResultadoPermisosI 
} from '../../Modelos/login.interface';
import { ApiService } from '../../service/api.service';
@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.css'
})
export class SidebarComponent implements OnInit{

   ImgPerfil: string = '';
  constructor(
    private router: Router,
    private api: ApiService,
    private cookeService: CookieService
  ) {}

  ngOnInit(): void {
      this.ImgPerfil = this.cookeService.get('img').trim();
  }
  permisos: ResultadoPermisosI = JSON.parse(localStorage.getItem('usuario')!);
}
