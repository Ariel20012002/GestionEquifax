import { Component, OnInit } from '@angular/core';
import { FormArray, FormControl, FormGroup, Validators } from '@angular/forms';
import { catchError, forkJoin, map, min, of } from 'rxjs';
import { Alertas } from 'src/app/Control/Alerts';
import { Fechas } from 'src/app/Control/Fechas';
import { TipoDeTexto } from 'src/app/Control/TipoDeTexto';
import { ApiService } from 'src/app/service/api.service';
import { ResultadoGestorI, ResultadoMenuI, ResultadoPermisosI, ResultadoServicioI } from 'src/app/Modelos/login.interface';
import { ActivatedRoute, Router } from '@angular/router';
import { Contrato_VendidoI, FiltroAsignacionesGestoresContratos, GestorI } from 'src/app/Modelos/response.interface';

@Component({
  selector: 'app-contratovendido',
  templateUrl: './contratovendido.component.html',
  styleUrl: './contratovendido.component.css'
})
export class ContratovendidoComponent implements OnInit {
  constructor(
      private api: ApiService,
      private alerta: Alertas,
      public Fechas: Fechas,
      private route: ActivatedRoute,
      public validar: TipoDeTexto,
      private router: Router
    ) { }

  ngOnInit(): void {
    
  }
  permisos: ResultadoPermisosI = JSON.parse(localStorage.getItem('usuario')!);
  Usuario: ResultadoGestorI = this.permisos.gestor;
  Servicio: ResultadoServicioI[] = this.permisos.servicio;
  MenuAcceso: ResultadoMenuI[] = this.permisos.menu;
  PaginaActual: ResultadoMenuI = this.MenuAcceso.find((elemento) => {
    return elemento.men_url === 'contrato-vendido';
  }) as ResultadoMenuI;
  Rol: string = this.Usuario.ges_rol;
  ConstanteFraccion: number = Number(this.Usuario.usr_fraccion_datos);
  RangoDatos: number = Number(this.Usuario.usr_rango_datos);
  LecturaEscritura: number = Number(this.PaginaActual.men_lectura);
  PaginaNombre: string = this.PaginaActual.men_descripcion;
  TituloFormulario = '';
  ListaGestor: GestorI[] = [];
  FraccionDatos: number = 0;
  loading: boolean = false;
  ListaContrato: any[] = [];
    // ****************************************** CONTROLES *****************************************************************
  BuscarForms = new FormGroup({
    identificacion: new FormControl('', Validators.required),
    nombres_persona: new FormControl('', Validators.required),
    gestor: new FormControl(0, Validators.required),
  });

  ResetBuscarForms() {
    this.BuscarForms.reset({
      identificacion: '',
      nombres_persona: '',
      gestor: 0
    });
  }
  ListarElementos(num:number){
    const CargandoLoad = document.getElementById(
          'Cargando'
        ) as HTMLInputElement;
        CargandoLoad.classList.add('modal--show');
        if (num === 1) {
          this.FraccionDatos = 0;
        }
        let datos = this.BuscarForms.value;
    
        let filtro: FiltroAsignacionesGestoresContratos = {
          identificacion: (datos.identificacion == ''
            ? '0'
            : datos.identificacion)!,
          nombres_persona: (datos.nombres_persona == ''
            ? '0'
            : datos.nombres_persona)!,
          // cartera: [7,10],
          gestor: datos.gestor!,
          tipo: 0,
        }
        this.loading = true;
        this.ListaContrato = [];
        this.api
          .GetContratosVendidosGestorFiltro(filtro)
          .pipe(
            map((tracks) => {
              this.ListaContrato = tracks['data'];
              console.log(this.ListaContrato);
              this.DatosTemporalesBusqueda = tracks['data'];
              if (this.ListaContrato.length === 0) {
                this.loading = false;
                this.alerta.NoExistenDatos();
                this.ContadorDatosGeneral = 0;
                this.ContadorDatos = 0;
              } else {
                this.loading = false;
                this.ContadorDatosGeneral = this.ListaContrato.length;
                this.FraccionarValores(this.ListaContrato, this.ConstanteFraccion);
              }
              CargandoLoad.classList.remove('modal--show');
            }),
            catchError((error) => {
              this.loading = false;
              CargandoLoad.classList.remove('modal--show');
              this.alerta.ErrorAlRecuperarElementos();
              throw new Error(error);
            })
          )
        .subscribe();


  }
  ListaGestores: GestorI[] = [];
    ListarGestoresObj() {
      this.ListaGestores = [];
      this.api
        .GetGestoresFracionadoFiltro('g', 20)
        .pipe(
          map((tracks) => {
            this.ListaGestores = tracks['data'];
          }),
          catchError((error) => {
            this.loading = false;
            this.alerta.ErrorAlRecuperarElementos();
            throw new Error(error);
          })
        )
      .subscribe();
    }
  
    ListarGestores() {
      this.ListaGestor = [];
      this.api
        .GetGestoresFracionado2(this.FraccionDatos, this.RangoDatos)
        .pipe(
          map((tracks) => {
            this.ListaGestor = tracks['data'];
            if (this.ListaGestor.length === 0) {
              this.loading = false;
              this.alerta.NoExistenDatos();
            } else {
            }
          }),
          catchError((error) => {
            this.loading = false;
            this.alerta.ErrorAlRecuperarElementos();
            throw new Error(error);
          })
        )
      .subscribe();
    }
    EliminarElemento(elemento: Contrato_VendidoI) {
        this.alerta.EliminarRegistro().then((confirmado) => {
          if (confirmado) {
            elemento.cont_ven_esactivo = '3';
            this.api.PutContratoVendido(elemento).subscribe((x) => {
              this.ListarElementos(1);
              this.alerta.RegistroEliminado();
            });
          }
        });
      }
    /*********************  FILTRO MODO GENERAL *********************** */
  DatosTemporalesBusqueda: any[] = [];

  FirltroPor: string = '';
  TextoFiltro = new FormControl({ value: '', disabled: true }, [
    Validators.required,
  ]);

  FiltrarPor(filtro: string) {
    this.FirltroPor = filtro;
    this.TextoFiltro.patchValue('');
    const inputElement = document.getElementById(
      'TxtFiltro'
    ) as HTMLInputElement;

    const ThIdentificacion = document.getElementById(
      'ThIdentificacion'
    ) as HTMLInputElement;

    const ThNombreRazonSocial = document.getElementById(
      'ThNombreRazonSocial'
    ) as HTMLInputElement;

    const ThGCGenerado = document.getElementById(
      'ThGCGenerado'
    ) as HTMLInputElement;

    ThIdentificacion.style.color = '';
    ThNombreRazonSocial.style.color = '';
    ThGCGenerado.style.color = '';
    inputElement.disabled = false;
    inputElement.focus();
  }
// ****************************************** PAGINACION *****************************************************************
  DatosCargaMasiva!: any[];
  DatosTemporales: any[] = [];
  ContadorDatos: number = 0;
  RangoPaginacion: number = 0;
  InicioPaginacion: number = 0;
  FinalPaginacion: number = 0;
  EncerarVariablesPaginacion() {
    this.ContadorDatos = 0;
    this.RangoPaginacion = 0;
    this.InicioPaginacion = 0;
    this.FinalPaginacion = 0;
    this.DatosTemporales = [];
  }
   FraccionarValores(datos?: any, rango?: number) {
    if (rango != null && datos != null) {
      this.EncerarVariablesPaginacion();
      this.ContadorDatos = datos.length;
      this.DatosTemporales = datos;
      this.RangoPaginacion = rango;
      this.FinalPaginacion = rango;
      this.DatosCargaMasiva = datos.slice(
        this.InicioPaginacion,
        this.FinalPaginacion
      );
    } else {
      this.DatosCargaMasiva = this.DatosTemporales.slice(
        this.InicioPaginacion,
        this.FinalPaginacion
      );
    }
  }
 // ****************************************** LISTAR ELEMENTOS *****************************************************************
  ContadorDatosGeneral: number = 0;
  BtnPreviousUser(rango?: number) {
    if (rango != null) {
      this.FraccionDatos = this.FraccionDatos - this.RangoDatos;
      //this.ListarElementos(2);
    }

    if (this.InicioPaginacion >= this.RangoPaginacion) {
      this.InicioPaginacion = this.InicioPaginacion - this.RangoPaginacion;
      this.FinalPaginacion = this.FinalPaginacion - this.RangoPaginacion;
      this.FraccionarValores();
    }
  }
    BtnNextUser(rango?: number) {
    if (rango != null) {
      this.FraccionDatos = this.FraccionDatos + this.RangoDatos;
      //this.ListarElementos(2);
    }
    this.InicioPaginacion = this.InicioPaginacion + this.RangoPaginacion;
    this.FinalPaginacion = this.FinalPaginacion + this.RangoPaginacion;
    this.FraccionarValores();
  }

  FiltrarLista(num: number) {
    const contador = this.TextoFiltro.value!.trim().length!;
    this.EncerarVariablesPaginacion();
    this.TextoFiltro.patchValue(this.TextoFiltro.value!.toUpperCase());
    const ThIdentificacion = document.getElementById(
      'ThIdentificacion'
    ) as HTMLInputElement;

    const ThNombreRazonSocial = document.getElementById(
      'ThNombreRazonSocial'
    ) as HTMLInputElement;

    const ThGCGenerado = document.getElementById(
      'ThGCGenerado'
    ) as HTMLInputElement;

    if (this.FirltroPor === 'Identificacion') {
      let nombre = this.TextoFiltro.value!;
      if (num === 0) {
        const resultado = this.ListaContrato.filter((elemento) => {
          return elemento.identificacion.includes(nombre.toUpperCase());
        });
        this.FraccionarValores(resultado, this.ConstanteFraccion);
      }
      if (contador != 0) {
        ThIdentificacion.style.color = 'red';
      } else {
        ThIdentificacion.style.color = '';
      }
    }

    if (this.FirltroPor === 'Nombre / Razon Social') {
      let nombre = this.TextoFiltro.value!;
      if (num === 0) {
        const resultado = this.ListaContrato.filter((elemento) => {
          return elemento.nombres_per.includes(nombre.toUpperCase());
        });
        this.FraccionarValores(resultado, this.ConstanteFraccion);
      }
      if (contador != 0) {
        ThNombreRazonSocial.style.color = 'red';
      } else {
        ThNombreRazonSocial.style.color = '';
      }
    }

    if (this.FirltroPor === 'Gestor Cont. Generado') {
      let nombre = this.TextoFiltro.value!;
      if (num === 0) {
        const resultado = this.ListaContrato.filter((elemento) => {
          return elemento.gestor.includes(nombre.toUpperCase());
        });
        this.FraccionarValores(resultado, this.ConstanteFraccion);
      }
      if (contador != 0) {
        ThGCGenerado.style.color = 'red';
      } else {
        ThGCGenerado.style.color = '';
      }
    }
  }

  VaciarFiltro() {
    const inputElement = document.getElementById(
      'TxtFiltro'
    ) as HTMLInputElement;
    const ThIdentificacion = document.getElementById(
      'ThIdentificacion'
    ) as HTMLInputElement;
    const ThNombreRazonSocial = document.getElementById(
      'ThNombreRazonSocial'
    ) as HTMLInputElement;
    const ThGCGenerado = document.getElementById(
      'ThGCGenerado'
    ) as HTMLInputElement;
    ThIdentificacion.style.color = '';
    ThNombreRazonSocial.style.color = '';
    ThGCGenerado.style.color = '';
    inputElement.disabled = true;
    this.FirltroPor = '';
    this.TextoFiltro.patchValue('');
    this.FraccionarValores(
      this.DatosTemporalesBusqueda,
      this.ConstanteFraccion
    );
  }

  // ****************************************** BUSQUEDA IDENTIFICACION *****************************************************************
  PersonaCedula = new FormControl({ value: 0, disabled: false }, Validators.required);

  BusquedaCedulaForms = new FormGroup({
    per_identificacion: new FormControl('', Validators.required)
  });

  ResetBusquedaCedulaForms() {
    this.BusquedaCedulaForms.reset({
      per_identificacion: '',
    });
  }
  

}
