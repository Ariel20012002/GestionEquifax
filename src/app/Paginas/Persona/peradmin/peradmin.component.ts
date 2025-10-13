import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { ResultadoMenuI, ResultadoPermisosI } from '../../../Modelos/login.interface';

@Component({
  selector: 'app-peradmin',
  templateUrl: './peradmin.component.html',
  styleUrl: './peradmin.component.css'
})

export class PeradminComponent implements OnInit {
  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private cookeService: CookieService
  ) {}

  PaginaMuestra: string = '';
  ngOnInit(): void {
    let id = this.route.snapshot.paramMap.get('id');
    if (id == 'O') {
      this.PaginaMuestra = id;
      this.SubMenus();
    }
    else {
    
    }
  }

  permisos: ResultadoPermisosI = JSON.parse(localStorage.getItem('usuario')!);
  Menus: ResultadoMenuI[] = this.permisos.menu;
  MenuClientes!: any[];
  async SubMenus() {
    this.MenuClientes = this.Menus.filter((elemento: any) => {
      return (
        elemento.men_url === 'correo' ||
        elemento.men_url === 'direccion' ||
        elemento.men_url === 'gestionllamada' ||
        elemento.men_url === 'persona' ||
        elemento.men_url === 'telefono' ||
        //elemento.men_url === 'leads' ||
        //elemento.men_url === 'basedatos' ||
        elemento.men_url === 'contrato' ||
        elemento.men_url === 'informacionsri'||
        elemento.men_url === 'cargar'
        /*
        ||
        elemento.men_url === 'clientecontrato'
        */
      );
    }).sort((a: any, b: any) => a.men_url.localeCompare(b.men_url));
  }

  BotonNavegar(url: string) {
    this.router.navigateByUrl(url);
  }
}
